# Arquitetura

## Visão geral

O sistema é um **monorepo** (gerenciado com pnpm workspaces) dividido em duas aplicações
principais e pacotes compartilhados:

```
erp-saas/
├── apps/
│   ├── api/     # NestJS - backend
│   └── web/     # Next.js 15 - frontend
├── docker/      # configs de infraestrutura (nginx, grafana, prometheus)
├── docs/        # documentação
└── .github/     # workflows de CI/CD
```

## Multi-tenancy

Estratégia adotada: **banco compartilhado, schema compartilhado, isolamento por coluna**
(`tenant_id`). Cada request autenticado carrega o `tenantId` no payload do JWT. Um
`TenantGuard` global injeta o tenant no contexto da requisição (`AsyncLocalStorage`) e o
`PrismaService` aplica automaticamente o filtro `tenant_id` em todas as queries via middleware
do Prisma (`$use`), evitando vazamento de dados entre empresas.

Vantagens dessa abordagem: menor custo operacional, migrations únicas, fácil de escalar
horizontalmente. Trade-off documentado: isolamento lógico (não físico) — aceitável para o
estágio atual do produto, com plano de evolução para *schema-per-tenant* caso um cliente exija
isolamento físico (ex.: setor financeiro/saúde).

## Camadas (Clean Architecture / DDD)

Cada módulo de negócio (`estoque`, `vendas`, `financeiro`, ...) é dividido em 4 camadas:

1. **Domain** — entidades e regras de negócio puras, sem dependência de framework.
2. **Application** — casos de uso (Commands e Queries, padrão CQRS), orquestram o domínio.
3. **Infrastructure** — implementação dos repositórios (Prisma), integrações externas.
4. **Interface** — controllers HTTP, DTOs, mapeamento de entrada/saída, validação.

A regra de dependência é sempre para dentro: `Interface → Application → Domain`, e
`Infrastructure` implementa interfaces (ports) definidas no `Domain`, seguindo o padrão
**Hexagonal (Ports & Adapters)**.

## CQRS

Leitura e escrita são modeladas como fluxos separados usando o `@nestjs/cqrs`:

- **Commands**: alteram estado (`CreateProductCommand`, `CloseSaleCommand`, ...).
- **Queries**: leitura otimizada, podem usar projeções específicas ou Elasticsearch para busca.
- **Events**: efeitos colaterais assíncronos (ex.: `ProductStockChangedEvent` dispara
  atualização de índice no Elasticsearch e notificação via RabbitMQ).

## Event-Driven

Módulos se comunicam por eventos de domínio publicados no RabbitMQ, reduzindo acoplamento.
Exemplo: ao finalizar uma venda, o módulo `Vendas` publica `SaleCompletedEvent`; os módulos
`Estoque` (baixa de estoque) e `Financeiro` (lançamento a receber) consomem o evento de forma
assíncrona, sem dependência direta entre si.

## Observabilidade

- **OpenTelemetry** instrumenta HTTP, Prisma e RabbitMQ, exportando traces.
- **Prometheus** expõe métricas de negócio e infraestrutura em `/metrics`.
- **Grafana** consome o Prometheus para dashboards operacionais.
- **Logs estruturados** (Pino) em JSON, com `request-id` para correlação entre serviços.

## Segurança

- Autenticação stateless com **JWT** (access token curto) + **Refresh Token** (rotativo,
  armazenado com hash no Redis).
- **RBAC**: papéis (`admin`, `gerente`, `vendedor`, ...) e permissões por módulo/ação.
- **OAuth2** para login social (Google) via Passport strategies.
- **Rate limiting** por IP/usuário com `@nestjs/throttler`.
- Cabeçalhos de segurança via `helmet`; CORS restrito por ambiente.
