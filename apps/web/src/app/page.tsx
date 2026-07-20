import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';

const modules = [
  { title: 'Financeiro', description: 'Contas a pagar/receber e fluxo de caixa' },
  { title: 'Estoque', description: 'Produtos, categorias e movimentações' },
  { title: 'Vendas & PDV', description: 'Pedidos, orçamentos e frente de caixa' },
  { title: 'CRM', description: 'Clientes e funil de vendas' },
  { title: 'Dashboard', description: 'KPIs em tempo real por empresa' },
  { title: 'IA (RAG)', description: 'Consultas em linguagem natural sobre seus dados' },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-12 px-6 py-16">
      <header className="flex flex-col gap-4 text-center">
        <span className="mx-auto rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
          Projeto de portfólio — Rodrigo Ferreira da Silva
        </span>
        <h1 className="text-4xl font-bold tracking-tight">ERP SaaS Multiempresa com IA</h1>
        <p className="mx-auto max-w-2xl text-muted-foreground">
          Sistema de gestão empresarial multi-tenant construído com Next.js, NestJS, PostgreSQL,
          Redis, RabbitMQ e Elasticsearch, seguindo DDD, Clean Architecture e CQRS.
        </p>
        <div className="flex justify-center gap-3">
          <Link href="/login">
            <Button>Entrar no sistema</Button>
          </Link>
          <a href="https://github.com/rodrigofsilva/erp-saas" target="_blank" rel="noreferrer">
            <Button variant="outline">Ver no GitHub</Button>
          </a>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((m) => (
          <Card key={m.title}>
            <CardTitle>{m.title}</CardTitle>
            <CardDescription>{m.description}</CardDescription>
          </Card>
        ))}
      </section>
    </main>
  );
}
