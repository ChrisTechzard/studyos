import { describe, expect, it } from "vitest";
import { getAdminService } from "@/modules/admin/server/instance";
import { GroupNotFoundError } from "@/modules/groups/errors";
import { UserIdSchema } from "@/modules/groups/domain";
import { getGroupService } from "@/modules/groups/server/instance";

const RUN = process.env.RUN_INTEGRATION_TESTS === "1";
const OWNER_ID = process.env.STUDYOS_INTEGRATION_OWNER_ID;

const describeIntegration = RUN && OWNER_ID ? describe : describe.skip;

describeIntegration("admin Postgres integration", () => {
  it("finds a group, archives it with an audit row, and restores it", async () => {
    const owner = UserIdSchema.parse(OWNER_ID);
    const groups = getGroupService();
    const admin = getAdminService();
    const unique = `admin-check-${Date.now()}`;

    const created = await groups.createGroup({
      actorId: owner,
      name: "Admin Integration Group",
      handle: unique,
      courseLabel: "OPS 101",
      level: "L200",
    });

    const search = await admin.listGroups(unique);
    expect(search.some((group) => group.id === created.group.id)).toBe(true);

    const detail = await admin.getGroupDetail(created.group.id);
    expect(detail.group.handle).toBe(unique);
    expect(detail.members.some((member) => member.role === "owner")).toBe(true);

    await admin.archiveGroup({ actorId: owner, groupId: created.group.id });

    const archived = await admin.getGroupDetail(created.group.id);
    expect(archived.group.archivedAt).not.toBeNull();

    await expect(groups.getGroupDetail({ actorId: owner, handle: unique })).rejects.toBeInstanceOf(
      GroupNotFoundError,
    );

    const audit = await admin.listRecentAudit(25);
    expect(audit.some((entry) =>
      entry.action === "group.archive" && entry.targetId === created.group.id,
    )).toBe(true);

    await admin.restoreGroup({ actorId: owner, groupId: created.group.id });

    const restored = await admin.getGroupDetail(created.group.id);
    expect(restored.group.archivedAt).toBeNull();
    await expect(groups.getGroupDetail({ actorId: owner, handle: unique })).resolves.toBeDefined();
  });

  it("reads the seeded managed content", async () => {
    const admin = getAdminService();
    const [tracks, messages] = await Promise.all([
      admin.listMusicTracks(),
      admin.listMotivationMessages(),
    ]);

    expect(tracks.length).toBeGreaterThan(0);
    expect(messages.length).toBeGreaterThan(0);
  });
});
