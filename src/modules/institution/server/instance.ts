import type { QueryResultRow as PgRow } from "pg";
import { isAdminUser } from "@/lib/auth/admin";
import { createDatabasePool } from "@/lib/database/pool";
import { createPostgresInstitutionRepository } from "@/modules/institution/postgres-repository";
import { InstitutionService } from "@/modules/institution/service";

const globalForInstitution = globalThis as typeof globalThis & {
  __studyOsInstitutionService?: InstitutionService;
};

export function getInstitutionService(): InstitutionService {
  if (globalForInstitution.__studyOsInstitutionService === undefined) {
    const pool = createDatabasePool();
    globalForInstitution.__studyOsInstitutionService = new InstitutionService(
      createPostgresInstitutionRepository(
        <TRow extends PgRow>(sql: string, params: readonly unknown[]): Promise<readonly TRow[]> =>
          pool.query<TRow>(sql, [...params]).then((result) => result.rows),
      ),
      (user) => isAdminUser(user),
    );
  }

  return globalForInstitution.__studyOsInstitutionService;
}
