import type { QueryResultRow as PgRow } from "pg";
import { createDatabasePool } from "@/lib/database/pool";
import { createPostgresContentRepository } from "@/modules/content/postgres-repository";
import { ContentService } from "@/modules/content/service";

const globalForContent = globalThis as typeof globalThis & {
  __studyOsContentService?: ContentService;
};

export function getContentService(): ContentService {
  if (globalForContent.__studyOsContentService === undefined) {
    const pool = createDatabasePool();

    globalForContent.__studyOsContentService = new ContentService({
      repository: createPostgresContentRepository(
        <TRow extends PgRow>(sql: string, params: readonly unknown[]): Promise<readonly TRow[]> =>
          pool.query<TRow>(sql, [...params]).then((result) => result.rows),
      ),
    });
  }

  return globalForContent.__studyOsContentService;
}
