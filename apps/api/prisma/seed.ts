import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const tenant = await prisma.tenant.upsert({
    where: { document: '00000000000191' },
    update: {},
    create: {
      name: 'Empresa Demo LTDA',
      document: '00000000000191',
    },
  });

  const passwordHash = await bcrypt.hash('123456', 10);

  await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: 'admin@demo.com' } },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'Administrador',
      email: 'admin@demo.com',
      passwordHash,
      role: Role.ADMIN,
    },
  });

  const category = await prisma.category.create({
    data: { tenantId: tenant.id, name: 'Eletrônicos' },
  });

  await prisma.product.createMany({
    data: [
      {
        tenantId: tenant.id,
        categoryId: category.id,
        sku: 'NB-001',
        name: 'Notebook 15"',
        price: 3499.9,
        costPrice: 2600,
        stockQty: 12,
        minStockQty: 3,
      },
      {
        tenantId: tenant.id,
        categoryId: category.id,
        sku: 'MO-002',
        name: 'Mouse sem fio',
        price: 79.9,
        costPrice: 35,
        stockQty: 50,
        minStockQty: 10,
      },
    ],
  });

  console.log('✅ Seed concluído. Login: admin@demo.com / senha: 123456');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
