import { AsyncLocalStorage } from 'node:async_hooks';

export interface TenantStore {
  tenantId: string;
  userId?: string;
}

export const tenantContext = new AsyncLocalStorage<TenantStore>();
