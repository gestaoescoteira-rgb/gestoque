import {
  attachTenantContext,
  findForTenant,
  listForTenant,
  type IdentifiableTenantScopedRecord,
} from "@/domain/tenant/tenant-scope";
import { requireTenantContext, type TenantContext } from "@/domain/tenant/tenant";

import { InMemoryTable } from "./in-memory-table";

/**
 * Tenant-scoped wrapper for the fictional development data adapter.
 *
 * All record access requires an explicit Tenant context. This is an
 * application-level simulation and is not a production security boundary.
 */
export class TenantScopedInMemoryTable<T extends IdentifiableTenantScopedRecord> {
  constructor(private readonly table: InMemoryTable<T>) {}

  list(context: TenantContext | null | undefined): T[] {
    const activeContext = requireTenantContext(context);
    return listForTenant(this.table.list(), activeContext);
  }

  findById(
    id: string,
    context: TenantContext | null | undefined,
  ): T | undefined {
    const activeContext = requireTenantContext(context);
    const record = this.table.findById(id);

    if (!record) {
      return undefined;
    }

    return findForTenant([record], id, activeContext);
  }

  insert(
    record: T,
    context: TenantContext | null | undefined,
  ): T {
    const scopedRecord = attachTenantContext(record, context) as T;
    return this.table.insert(scopedRecord);
  }

  update(
    id: string,
    context: TenantContext | null | undefined,
    updateRecord: (current: T) => T,
  ): T | undefined {
    const activeContext = requireTenantContext(context);
    const current = this.findById(id, activeContext);

    if (!current) {
      return undefined;
    }

    return this.table.update(id, (storedRecord) => {
      const updatedRecord = updateRecord(storedRecord);

      if (updatedRecord.tenantId !== activeContext.tenantId) {
        throw new Error("A record Tenant cannot be changed.");
      }

      return updatedRecord;
    });
  }

  delete(
    id: string,
    context: TenantContext | null | undefined,
  ): boolean {
    const activeContext = requireTenantContext(context);

    if (!this.findById(id, activeContext)) {
      return false;
    }

    return this.table.delete(id);
  }
}
