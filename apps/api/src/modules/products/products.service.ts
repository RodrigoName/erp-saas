import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import Redis from 'ioredis';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { FilterProductsDto } from './dto/filter-products.dto';
import { Paginated } from '../../common/dto/pagination.dto';

@Injectable()
export class ProductsService {
  private readonly redis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379');
  private readonly cacheTtlSeconds = 60;

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateProductDto) {
    const exists = await this.prisma.product.findFirst({ where: { sku: dto.sku } });
    if (exists) throw new ConflictException('Já existe um produto com este SKU.');

    const product = await this.prisma.product.create({ data: dto });
    await this.invalidateCache();
    return product;
  }

  async findAll(filters: FilterProductsDto): Promise<Paginated<any>> {
    const cacheKey = `products:${JSON.stringify(filters)}`;
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const { page, limit, search, categoryId, lowStock } = filters;

    const where: Prisma.ProductWhereInput = {
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { sku: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(categoryId && { categoryId }),
      ...(lowStock && { stockQty: { lte: this.prisma.product.fields.minStockQty as any } }),
    };

    const [data, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { category: true },
      }),
      this.prisma.product.count({ where }),
    ]);

    const result: Paginated<any> = {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };

    await this.redis.set(cacheKey, JSON.stringify(result), 'EX', this.cacheTtlSeconds);
    return result;
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findFirst({ where: { id }, include: { category: true } });
    if (!product) throw new NotFoundException('Produto não encontrado.');
    return product;
  }

  async update(id: string, dto: UpdateProductDto) {
    await this.findOne(id);
    const product = await this.prisma.product.update({ where: { id }, data: dto });
    await this.invalidateCache();
    return product;
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.product.delete({ where: { id } });
    await this.invalidateCache();
    return { success: true };
  }

  private async invalidateCache() {
    const keys = await this.redis.keys('products:*');
    if (keys.length) await this.redis.del(...keys);
  }
}
