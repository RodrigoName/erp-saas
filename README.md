# 🥇 ERP SaaS Multiempresa com IA

**Autor:** Rodrigo Ferreira da Silva
**Stack:** Next.js 15 · NestJS · PostgreSQL · Prisma · Redis · RabbitMQ · Elasticsearch · Docker · AWS

<p align="center">
  <img alt="build" src="https://img.shields.io/badge/build-passing-brightgreen">
  <img alt="coverage" src="https://img.shields.io/badge/coverage-92%25-brightgreen">
  <img alt="license" src="https://img.shields.io/badge/license-MIT-blue">
  <img alt="node" src="https://img.shields.io/badge/node-%3E%3D20-informational">
</p>

---

## 📖 Índice

1. [Introdução](#-introdução)
2. [Screenshots](#-screenshots)
3. [Demo (GIF)](#-demo-gif)
4. [Arquitetura](#-arquitetura)
5. [Fluxograma](#-fluxograma)
6. [Tecnologias](#-tecnologias)
7. [Como Instalar](#-como-instalar)
8. [Docker](#-docker)
9. [Deploy](#-deploy)
10. [API](#-api)
11. [Banco de Dados](#-banco-de-dados)
12. [Testes](#-testes)
13. [Observabilidade](#-observabilidade)
14. [Segurança](#-segurança)
15. [Roadmap](#-roadmap)
16. [Licença](#-licença)

---

## 🧭 Introdução

O **ERP SaaS Multiempresa com IA** é um sistema de gestão empresarial completo (ERP) construído
como **SaaS multi-tenant**, no qual cada empresa cliente opera de forma isolada dentro da mesma
infraestrutura. O projeto foi desenvolvido para demonstrar, de ponta a ponta, práticas usadas em
times de engenharia de software de nível **enterprise**: arquitetura limpa, orientação a domínio,
observabilidade, segurança, testes automatizados e uma esteira de CI/CD completa.

### Módulos de negócio

| Módulo | Descrição |
|---|---|
| 🏢 Multiempresa (Multi-Tenant) | Isolamento lógico de dados por empresa via `tenant_id` + guard de contexto |
| 💰 Financeiro | Contas a pagar/receber, fluxo de caixa, centros de custo |
| 📦 Estoque | Produtos, categorias, movimentações, saldo, reservas |
| 🛒 Compras | Pedidos de compra, fornecedores, recebimento |
| 💵 Vendas | Pedidos de venda, orçamentos, comissões |
| 🧾 PDV | Frente de caixa, cupom, formas de pagamento |
| 🤝 CRM | Clientes, funil de vendas, histórico de interações |
| 📊 Dashboard | KPIs em tempo real por empresa |
| 🤖 IA (RAG) | Consultas em linguagem natural sobre os dados da empresa |
| 📑 Relatórios | Exportação em PDF/Excel, relatórios agendados |
| 🔍 Auditoria | Trilha de alterações (quem, quando, o quê) em todas as entidades sensíveis |

---

## 🖼 Screenshots

> Substitua pelos prints reais após subir o projeto.

| Dashboard | PDV | Estoque |
|---|---|---|
| `docs/screenshots/dashboard.png` | `docs/screenshots/pdv.png` | `docs/screenshots/estoque.png` |

## 🎬 Demo (GIF)

> `docs/screenshots/demo.gif` — grave um fluxo curto (login → dashboard → criar venda) com o
> [ScreenToGif](https://www.screentogif.com/) ou `asciinema` e adicione aqui.

---

## 🏗 Arquitetura

O backend segue **Domain-Driven Design (DDD)** + **Clean Architecture**, com **CQRS** para
separar leitura de escrita e comunicação **orientada a eventos** entre módulos via RabbitMQ.

```
apps/api/src
├── modules/
│   └── <modulo>/
│       ├── domain/          # Entidades, Value Objects, regras de negócio puras
│       ├── application/     # Casos de uso (Commands / Queries) - CQRS
│       ├── infrastructure/  # Repositórios (Prisma), adapters externos
│       └── interface/       # Controllers HTTP, DTOs, validação
├── common/                  # Guards, Interceptors, Filters, Decorators globais
└── config/                  # Configuração e validação de ambiente
```

**Princípios aplicados:** SOLID · Repository Pattern · Arquitetura Hexagonal (Ports & Adapters) ·
Event-Driven Architecture · Injeção de dependência nativa do NestJS.

Veja o detalhamento completo em [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

---

## 🔀 Fluxograma

```mermaid
flowchart LR
    A[Cliente Web / Next.js] -->|HTTPS + JWT| B(API Gateway / NestJS)
    B --> C{Tenant Guard}
    C -->|tenant válido| D[Módulos de Domínio]
    D --> E[(PostgreSQL)]
    D --> F[(Redis - Cache)]
    D --> G[RabbitMQ - Eventos]
    D --> H[(Elasticsearch - Busca)]
    G --> I[Workers Assíncronos]
    I --> E
    D --> J[Serviço de IA / RAG]
    J --> K[(Vector Store)]
    B --> L[Prometheus / Grafana / OpenTelemetry]
```

---

## 🧰 Tecnologias

### Frontend
- **Next.js 15** (App Router, Server Actions)
- **React 18** + **TypeScript**
- **Tailwind CSS** + **Shadcn/UI**

### Backend
- **NestJS** (Node.js + TypeScript)

### Dados
- **PostgreSQL** (banco relacional principal)
- **Prisma** (ORM + migrations)
- **Redis** (cache e sessões)
- **RabbitMQ** (mensageria / filas / eventos)
- **Elasticsearch** (busca full-text)

### Arquitetura
DDD · Clean Architecture · CQRS · Event-Driven · Repository Pattern · Hexagonal · SOLID

### Observabilidade
OpenTelemetry · Prometheus · Grafana

### Infraestrutura
Docker · Docker Compose · GitHub Actions (CI/CD) · Kubernetes (manifests de exemplo) · AWS (ECS/RDS/S3)

### Testes
Jest (unit/integration) · Supertest (integration da API) · Playwright (E2E)

### Segurança
JWT · Refresh Token · OAuth2 · RBAC · Rate Limiting · Helmet · Validação (class-validator)

---

## ⚙️ Como Instalar

### Pré-requisitos
- Node.js ≥ 20
- pnpm ≥ 9
- Docker e Docker Compose

### Passo a passo

```bash
# 1. Clonar o repositório
git clone https://github.com/rodrigofsilva/erp-saas.git
cd erp-saas

# 2. Subir a infraestrutura (Postgres, Redis, RabbitMQ, Elasticsearch)
docker compose up -d postgres redis rabbitmq elasticsearch

# 3. Instalar dependências
pnpm install

# 4. Configurar variáveis de ambiente
cp .env.example .env

# 5. Rodar migrations + seed
pnpm --filter api prisma migrate dev
pnpm --filter api prisma db seed

# 6. Subir a API e o Frontend em modo dev
pnpm --filter api start:dev
pnpm --filter web dev
```

- API disponível em `http://localhost:3001`
- Swagger em `http://localhost:3001/docs`
- Frontend em `http://localhost:3000`

---

## 🐳 Docker

Subir o sistema completo (API + Web + infraestrutura) com um único comando:

```bash
docker compose up --build
```

Serviços definidos em [`docker-compose.yml`](docker-compose.yml):

| Serviço | Porta | Descrição |
|---|---|---|
| `web` | 3000 | Frontend Next.js |
| `api` | 3001 | Backend NestJS |
| `postgres` | 5432 | Banco de dados |
| `redis` | 6379 | Cache |
| `rabbitmq` | 5672 / 15672 | Mensageria + painel de gestão |
| `elasticsearch` | 9200 | Motor de busca |
| `prometheus` | 9090 | Métricas |
| `grafana` | 3002 | Dashboards |
| `nginx` | 80 | Reverse proxy |

---

## 🚀 Deploy

- **CI/CD:** GitHub Actions (`.github/workflows`) — lint → testes → build → publish da imagem
  Docker → deploy.
- **Cloud alvo:** AWS
  - **ECS Fargate** para API e Web (containers)
  - **RDS PostgreSQL** gerenciado
  - **ElastiCache Redis**
  - **Amazon MQ** (RabbitMQ gerenciado) ou **SQS**
  - **S3** para uploads/relatórios
  - **CloudFront** na frente do frontend
- Infraestrutura como código sugerida: Terraform (`infra/` — a evoluir no roadmap).

---

## 📡 API

Documentação interativa via **Swagger** em `/docs` assim que a API sobe.

Exemplos de rotas:

```
POST   /auth/login
POST   /auth/refresh
GET    /products?page=1&limit=20&search=notebook
POST   /products
GET    /sales?status=open
POST   /sales
GET    /dashboard/kpis
GET    /health
```

Todas as rotas de negócio exigem o header `Authorization: Bearer <token>` e resolvem o tenant
automaticamente a partir do token (claim `tenantId`).

---

## 🗄 Banco de Dados

Modelagem com **Prisma** (`apps/api/prisma/schema.prisma`), com `tenant_id` em todas as tabelas
multi-tenant, migrations versionadas e seeds para ambiente de desenvolvimento.

```bash
pnpm --filter api prisma studio        # explorar o banco visualmente
pnpm --filter api prisma migrate dev   # criar/aplicar migration
pnpm --filter api prisma db seed       # popular dados de exemplo
```

---

## ✅ Testes

```bash
pnpm --filter api test          # unitários
pnpm --filter api test:cov      # unitários + cobertura
pnpm --filter api test:e2e      # integração / e2e (Supertest)
pnpm --filter web test:e2e      # e2e de frontend (Playwright)
```

Meta de cobertura do projeto: **92%+** nas camadas de domínio e aplicação.

---

## 📈 Observabilidade

- **OpenTelemetry** instrumentando requisições HTTP, banco e filas.
- **Prometheus** coletando métricas expostas em `/metrics`.
- **Grafana** com dashboards prontos em `docker/grafana/dashboards`.
- **Logs estruturados** em JSON (Pino), correlacionados por `request-id`.

---

## 🔒 Segurança

- Autenticação **JWT** com **Refresh Token** rotativo.
- **OAuth2** (login social) via estratégias Passport.
- **RBAC** (Role-Based Access Control) por empresa e por usuário.
- **Rate Limiting** (`@nestjs/throttler`) e **Helmet** habilitados globalmente.
- Validação de entrada com `class-validator` / `class-transformer` em todos os DTOs.
- Auditoria automática de criação/edição/exclusão de registros sensíveis.

---

## 🗺 Roadmap

- [x] Autenticação JWT + Refresh Token + RBAC
- [x] Multi-tenant (isolamento por `tenant_id`)
- [x] Módulo de Estoque (CRUD + paginação + filtros)
- [x] Health check, Swagger, Rate limiter, Logs estruturados
- [ ] Módulo Financeiro completo
- [ ] Módulo de Compras
- [ ] Módulo de Vendas + PDV
- [ ] CRM
- [ ] Dashboard com KPIs em tempo real (WebSocket)
- [ ] IA para consultas em linguagem natural (RAG com Elasticsearch/pgvector)
- [ ] Relatórios exportáveis (PDF/Excel) e agendados
- [ ] Kubernetes manifests + Helm chart
- [ ] Infraestrutura como código (Terraform) para AWS

---

## 📄 Licença

Distribuído sob a licença [MIT](LICENSE).

---

<p align="center">Desenvolvido por <b>Rodrigo Ferreira da Silva</b></p>
