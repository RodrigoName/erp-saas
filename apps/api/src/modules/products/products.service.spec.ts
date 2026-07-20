import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { ProductsService } from './products.service';
import { PrismaService } from '../../common/prisma/prisma.service';

describe('ProductsService', () => {
  let service: ProductsService;
  let prisma: {
    product: {
      findFirst: jest.Mock;
      create: jest.Mock;
      findMany: jest.Mock;
      count: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
      fields: any;
    };
  };

  beforeEach(async () => {
    prisma = {
      product: {
        findFirst: jest.fn(),
        create: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        fields: {},
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [ProductsService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    // Evita conexão real com Redis nos testes unitários
    (service as any).redis = {
      get: jest.fn().mockResolvedValue(null),
      set: jest.fn(),
      keys: jest.fn().mockResolvedValue([]),
      del: jest.fn(),
    };
  });

  it('deve criar um produto quando o SKU não existe', async () => {
    prisma.product.findFirst.mockResolvedValue(null);
    prisma.product.create.mockResolvedValue({ id: '1', sku: 'ABC-1' });

    const result = await service.create({
      sku: 'ABC-1',
      name: 'Produto Teste',
      price: 10,
      costPrice: 5,
    } as any);

    expect(result).toEqual({ id: '1', sku: 'ABC-1' });
    expect(prisma.product.create).toHaveBeenCalled();
  });

  it('deve lançar ConflictException se o SKU já existir', async () => {
    prisma.product.findFirst.mockResolvedValue({ id: '1', sku: 'ABC-1' });

    await expect(
      service.create({ sku: 'ABC-1', name: 'X', price: 1, costPrice: 1 } as any),
    ).rejects.toThrow(ConflictException);
  });

  it('deve lançar NotFoundException ao buscar produto inexistente', async () => {
    prisma.product.findFirst.mockResolvedValue(null);
    await expect(service.findOne('id-invalido')).rejects.toThrow(NotFoundException);
  });

  it('deve retornar produtos paginados', async () => {
    prisma.product.findMany.mockResolvedValue([{ id: '1' }]);
    prisma.product.count.mockResolvedValue(1);

    const result = await service.findAll({ page: 1, limit: 20 } as any);

    expect(result.data).toHaveLength(1);
    expect(result.meta.total).toBe(1);
  });
});
