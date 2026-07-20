import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { tenantContext } from '../middlewares/tenant-context';

/**
 * Lê o `tenantId` e `userId` do usuário autenticado (payload do JWT,
 * anexado pela JwtStrategy em `request.user`) e os disponibiliza durante
 * todo o ciclo de vida da requisição via AsyncLocalStorage, para que o
 * PrismaService aplique o isolamento multi-tenant automaticamente.
 */
@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user?.tenantId) {
      throw new ForbiddenException('Tenant não identificado para este usuário.');
    }

    tenantContext.enterWith({ tenantId: user.tenantId, userId: user.sub });
    return true;
  }
}
