import { describe, expect, it } from "vitest";
import { createDatabasePool } from "@/lib/database/pool";
import { createPostgresInstitutionRepository } from "@/modules/institution/postgres-repository";
import { InstitutionService } from "@/modules/institution/service";

const integrationEnabled = process.env.RUN_INTEGRATION_TESTS === "true";

describe.skipIf(!integrationEnabled)("institution service integration", () => {
  it("enforces platform-admin and tenant-safe service rules", async () => {
    const pool = createDatabasePool();
    const q = (s: string, p: unknown[] = []) => pool.query(s, p).then((r) => r.rows);
    const insts = await q("select id from public.institutions where slug in ('demo-university-a','demo-university-b') order by slug");
    expect(insts).toHaveLength(2);
    const instA = insts[0] as { id: string };
    const instB = insts[1] as { id: string };
    const profile = (await q("select id from public.profiles order by created_at asc limit 1"))[0] as { id: string };
    const fakeUser = "00000000-0000-0000-0000-000000000000";
    const svc = new InstitutionService(
      createPostgresInstitutionRepository((sql, params) => pool.query(sql, [...params]).then((r) => r.rows as readonly Record<string, unknown>[])),
      (user) => user.id === "platform-admin-id",
    );

    await expect(svc.listAllInstitutions({ id: fakeUser, email: "nobody@example.com" })).rejects.toMatchObject({ code: "INSTITUTION_FORBIDDEN" });
    await expect(svc.createInstitution({ actorId: fakeUser, actorEmail: "nobody@example.com", name: "Hack", slug: "hack-x", isDemo: false })).rejects.toMatchObject({ code: "INSTITUTION_FORBIDDEN" });
    await expect(svc.setInstitutionStatus({ actorId: fakeUser, actorEmail: "nobody@example.com", institutionId: instA.id, status: "suspended" })).rejects.toMatchObject({ code: "INSTITUTION_FORBIDDEN" });
    await expect(svc.assignInstitutionAdmin({ actorId: fakeUser, actorEmail: "nobody@example.com", institutionId: instA.id, userId: profile.id })).rejects.toMatchObject({ code: "INSTITUTION_FORBIDDEN" });
    await expect(svc.joinInstitution({ userId: profile.id, institutionId: fakeUser })).rejects.toMatchObject({ code: "INSTITUTION_NOT_FOUND" });
    await expect(svc.updateAcademicProfile({ userId: profile.id, institutionId: instA.id, faculty: "Hacked" })).rejects.toMatchObject({ code: "INSTITUTION_FORBIDDEN" });

    await q("update public.institutions set status='suspended' where id=$1", [instB.id]);
    try {
      await expect(svc.joinInstitution({ userId: profile.id, institutionId: instB.id })).rejects.toMatchObject({ code: "INSTITUTION_NOT_FOUND" });
    } finally {
      await q("update public.institutions set status='active' where id=$1", [instB.id]);
    }

    const active = await svc.listActiveInstitutions();
    expect(active.some((i) => i.slug === "demo-university-a")).toBe(true);

    await pool.end();
  });
});
