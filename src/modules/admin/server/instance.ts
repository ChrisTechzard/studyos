import { randomUUID } from "node:crypto";
import type { QueryResultRow as PgRow } from "pg";
import { createDatabasePool } from "@/lib/database/pool";
import { createPostgresAdminRepository } from "@/modules/admin/postgres-repository";
import { AdminService } from "@/modules/admin/service";

const globalForAdmin = globalThis as typeof globalThis & {
  __studyOsAdminService?: AdminService;
};

export function getAdminService(): AdminService {
  if (globalForAdmin.__studyOsAdminService === undefined) {
    const pool = createDatabasePool();

    globalForAdmin.__studyOsAdminService = new AdminService({
      repository: createPostgresAdminRepository(
        <TRow extends PgRow>(sql: string, params: readonly unknown[]): Promise<readonly TRow[]> =>
          pool.query<TRow>(sql, [...params]).then((result) => result.rows),
      ),
      clock: { now: () => new Date() },
      idGenerator: { next: () => randomUUID() },
    });
  }

  return globalForAdmin.__studyOsAdminService;
}
