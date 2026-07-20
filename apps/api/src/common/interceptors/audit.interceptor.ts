import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { PrismaService } from '../prisma/prisma.service';
import { tenantContext } from '../middlewares/tenant-context';

/**
 * Registra em `audit_logs` as operações de escrita (POST/PUT/PATCH/DELETE)
 * feitas em rotas marcadas com o metadata `audit:entity`.
 */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const entity = Reflect.getMetadata('audit:entity', context.getHandler());

    if (!entity || !['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) {
      return next.handle();
    }

    return next.handle().pipe(
      tap(async (result) => {
        const store = tenantContext.getStore();
        if (!store) return;

        await this.prisma.auditLog.create({
          data: {
            tenantId: store.tenantId,
            userId: store.userId,
            entity,
            entityId: result?.id ?? request.params?.id ?? 'unknown',
            action:
              request.method === 'POST'
                ? 'CREATE'
                : request.method === 'DELETE'
                  ? 'DELETE'
                  : 'UPDATE',
            afterData: result,
          },
        });
      }),
    );
  }
}
