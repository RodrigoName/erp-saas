import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { tenantContext } from '../middlewares/tenant-context';

/**
 * PrismaService estendido para reforçar o isolamento multi-tenant.
 *
 * Modelos que possuem a coluna `tenantId` têm o filtro aplicado
 * automaticamente com base no tenant corrente (AsyncLocalStorage),
 * evitando que uma query esqueça o `where: { tenantId }` e vaze dados
 * entre empresas.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly tenantScopedModels = new Set([
    'user',
    'product',
    'category',
    'customer',
    'sale',
    'auditLog',
  ]);

  async onModuleInit() {
    await this.$connect();

    this.$use(async (params, next) => {
      const tenantId = tenantContext.getStore()?.tenantId;

      if (tenantId && this.tenantScopedModels.has(params.model?.charAt(0).toLowerCase() + (params.model?.slice(1) ?? ''))) {
        if (['findFirst', 'findMany', 'count', 'update', 'updateMany', 'delete', 'deleteMany'].includes(params.action)) {
          params.args = params.args || {};
          params.args.where = { ...params.args.where, tenantId };
        }
        if (['create'].includes(params.action)) {
          params.args.data = { ...params.args.data, tenantId };
        }
      }

      return next(params);
    });
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
