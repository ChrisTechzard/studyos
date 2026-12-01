import { describe, expect, it } from "vitest";
import { UserIdSchema } from "@/modules/groups/domain";
import { GroupAuthorizationError, GroupNotFoundError } from "@/modules/groups/errors";
import { getGroupService } from "@/modules/groups/server/instance";

const RUN = process.env.RUN_INTEGRATION_TESTS === "1";
const OWNER_ID = process.env.STUDYOS_INTEGRATION_OWNER_ID;
const JOINER_ID = process.env.STUDYOS_INTEGRATION_JOINER_ID;
const OUTSIDER_ID = process.env.STUDYOS_INTEGRATION_OUTSIDER_ID;

const describeIntegration = RUN && OWNER_ID && JOINER_ID && OUTSIDER_ID ? describe : describe.skip;

describeIntegration("groups Postgres integration", () => {
  it("supports create, join, scoped detail, and owner-only invite rotation", async () => {
    const owner = UserIdSchema.parse(OWNER_ID);
    const joiner = UserIdSchema.parse(JOINER_ID);
    const outsider = UserIdSchema.parse(OUTSIDER_ID);
    const service = getGroupService();
    const handle = `integration-${Date.now()}`;

    const created = await service.createGroup({
      actorId: owner,
      name: "Integration Group",
      handle,
      level: "L200",
      courseLabel: "StudyOS",
    });

    await expect(service.getGroupDetail({ actorId: outsider, handle })).rejects.toBeInstanceOf(
      GroupNotFoundError,
    );

    await service.joinGroup({ actorId: joiner, inviteCode: created.inviteCode });

    await expect(
      service.regenerateInviteCode({ actorId: joiner, groupId: created.group.id }),
    ).rejects.toBeInstanceOf(GroupAuthorizationError);

    const rotated = await service.regenerateInviteCode({
      actorId: owner,
      groupId: created.group.id,
    });
    expect(rotated.inviteCode).not.toBe(created.inviteCode);

    await expect(
      service.joinGroup({ actorId: outsider, inviteCode: created.inviteCode }),
    ).rejects.toBeInstanceOf(GroupNotFoundError);

    await service.joinGroup({ actorId: outsider, inviteCode: rotated.inviteCode });

    const detail = await service.getGroupDetail({ actorId: owner, handle });
    expect(detail.members.map((member) => member.userId)).toEqual([owner, joiner, outsider]);

    const ownerGroups = await service.listGroups(owner);
    expect(ownerGroups.some((group) => group.id === created.group.id && group.memberCount === 3)).toBe(
      true,
    );
  });
});
