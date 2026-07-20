'use client';

import { useEffect, useState } from 'react';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import { api } from '@/lib/api';

interface Product {
  id: string;
  name: string;
  sku: string;
  stockQty: number;
  price: number;
}

export default function DashboardPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = sessionStorage.getItem('accessToken');
    if (!token) {
      setError('Você precisa entrar novamente.');
      return;
    }
    api
      .getProducts(token, '?page=1&limit=10')
      .then((res: any) => setProducts(res.data ?? []))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-10">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardDescription>Produtos cadastrados</CardDescription>
          <CardTitle>{products.length}</CardTitle>
        </Card>
        <Card>
          <CardDescription>Estoque total</CardDescription>
          <CardTitle>{products.reduce((acc, p) => acc + p.stockQty, 0)}</CardTitle>
        </Card>
        <Card>
          <CardDescription>Valor em estoque</CardDescription>
          <CardTitle>
            {products
              .reduce((acc, p) => acc + p.stockQty * p.price, 0)
              .toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </CardTitle>
        </Card>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <Card>
        <CardTitle className="mb-4">Produtos</CardTitle>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-muted-foreground">
              <th className="py-2">SKU</th>
              <th className="py-2">Nome</th>
              <th className="py-2">Estoque</th>
              <th className="py-2">Preço</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-border/50">
                <td className="py-2">{p.sku}</td>
                <td className="py-2">{p.name}</td>
                <td className="py-2">{p.stockQty}</td>
                <td className="py-2">
                  {p.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </main>
  );
}
