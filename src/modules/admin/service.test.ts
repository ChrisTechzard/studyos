import { describe, expect, it, vi } from "vitest";
import {
  AdminNotFoundError,
  AdminValidationError,
} from "@/modules/admin/errors";
import type {
  AdminGroupDetail,
  AdminGroupRow,
  AdminMotivationMessage,
  AdminMusicTrack,
  AdminOverview,
  AdminUserRow,
} from "@/modules/admin/domain";
import type { AdminRepository } from "@/modules/admin/ports";
import { AdminService } from "@/modules/admin/service";
import { GroupIdSchema, UserIdSchema } from "@/modules/groups/domain";

const ACTOR = UserIdSchema.parse("actor-admin");
const OWNER = UserIdSchema.parse("owner-1");
const GROUP_ID = GroupIdSchema.parse("11111111-1111-4111-8111-111111111111");
const MESSAGE_ID = "22222222-2222-4222-8222-222222222222";
const NOW = new Date("2026-12-02T09:00:00.000Z");
const NOW_ISO = NOW.toISOString();

const user: AdminUserRow = {
  id: UserIdSchema.parse("user-1"),
  email: "student@studyos.app",
  displayName: "Student",
  createdAt: NOW_ISO,
  taskCount: 2,
  sessionCount: 1,
  groupCount: 1,
};

const group: AdminGroupRow = {
  id: GROUP_ID,
  name: "Algorithms Circle",
  handle: "algorithms-circle",
  ownerId: OWNER,
  ownerEmail: "owner@studyos.app",
  memberCount: 2,
  createdAt: NOW_ISO,
  archivedAt: null,
};

function createService(overrides: Partial<AdminRepository> = {}) {
  const repository: AdminRepository = {
    getOverview: vi.fn(async (): Promise<AdminOverview> => ({
      userCount: 1,
      groupCount: 1,
      archivedGroupCount: 0,
      taskCount: 2,
      sessionCount: 1,
      activeMusicTrackCount: 1,
      activeMessageCount: 1,
      recentAudit: [],
    })),
    listUsers: vi.fn(async () => [user]),
    listGroups: vi.fn(async () => [group]),
    getGroupDetail: vi.fn(async (): Promise<AdminGroupDetail | null> => ({
      group,
      members: [
        {
          userId: OWNER,
          email: "owner@studyos.app",
          displayName: null,
          role: "owner",
          joinedAt: NOW_ISO,
        },
      ],
    })),
    archiveGroup: vi.fn(async () => true),
    restoreGroup: vi.fn(async () => true),
    listMusicTracks: vi.fn(async (): Promise<readonly AdminMusicTrack[]> => []),
    createMusicTrack: vi.fn(async () => undefined),
    setMusicTrackActive: vi.fn(async () => true),
    listMotivationMessages: vi.fn(async (): Promise<readonly AdminMotivationMessage[]> => []),
    createMotivationMessage: vi.fn(async () => undefined),
    setMotivationMessageActive: vi.fn(async () => true),
    listRecentAudit: vi.fn(async () => []),
    ...overrides,
  };
  const service = new AdminService({
    repository,
    clock: { now: () => NOW },
    idGenerator: { next: () => MESSAGE_ID },
  });

  return { repository, service };
}

describe("AdminService", () => {
  it("normalizes search text before querying users and groups", async () => {
    const { repository, service } = createService();

    await service.listUsers("  student  ");
    await service.listGroups("\t algorithms \n");

    expect(repository.listUsers).toHaveBeenCalledWith("student");
    expect(repository.listGroups).toHaveBeenCalledWith("algorithms");
  });

  it("archives and restores a group with the clock timestamp", async () => {
    const { repository, service } = createService();

    await service.archiveGroup({ actorId: ACTOR, groupId: GROUP_ID });
    await service.restoreGroup({ actorId: ACTOR, groupId: GROUP_ID });

    expect(repository.archiveGroup).toHaveBeenCalledWith(ACTOR, GROUP_ID, NOW_ISO);
    expect(repository.restoreGroup).toHaveBeenCalledWith(ACTOR, GROUP_ID, NOW_ISO);
  });

  it("rejects an unknown group and a missing group detail", async () => {
    const archive = createService({ archiveGroup: vi.fn(async () => false) });
    const detail = createService({ getGroupDetail: vi.fn(async () => null) });

    await expect(
      archive.service.archiveGroup({ actorId: ACTOR, groupId: GROUP_ID }),
    ).rejects.toBeInstanceOf(AdminNotFoundError);
    await expect(detail.service.getGroupDetail(GROUP_ID)).rejects.toBeInstanceOf(AdminNotFoundError);
  });

  it("validates music input before writing", async () => {
    const { repository, service } = createService();

    await expect(service.createMusicTrack({
      actorId: ACTOR,
      id: "Not Valid",
      title: "Track",
      artist: "Artist",
      src: "https://example.com/track.mp3",
      mood: "Calm",
      sortOrder: 0,
    })).rejects.toBeInstanceOf(AdminValidationError);

    await expect(service.createMusicTrack({
      actorId: ACTOR,
      id: "valid-track",
      title: "Track",
      artist: "Artist",
      src: "not-a-url",
      mood: "Calm",
      sortOrder: 0,
    })).rejects.toBeInstanceOf(AdminValidationError);

    expect(repository.createMusicTrack).not.toHaveBeenCalled();
  });

  it("creates a music track with the clock timestamp", async () => {
    const { repository, service } = createService();

    await service.createMusicTrack({
      actorId: ACTOR,
      id: "valid-track",
      title: " Track ",
      artist: " Artist ",
      src: "https://example.com/track.mp3",
      mood: " Calm ",
      sortOrder: 5,
    });

    expect(repository.createMusicTrack).toHaveBeenCalledWith({
      actorId: ACTOR,
      id: "valid-track",
      title: "Track",
      artist: "Artist",
      src: "https://example.com/track.mp3",
      mood: "Calm",
      sortOrder: 5,
      createdAt: NOW_ISO,
    });
  });

  it("validates and toggles motivation messages", async () => {
    const { repository, service } = createService();

    await expect(service.createMotivationMessage({
      actorId: ACTOR,
      message: "  ",
      sortOrder: 0,
    })).rejects.toBeInstanceOf(AdminValidationError);

    await service.createMotivationMessage({
      actorId: ACTOR,
      message: "Keep going",
      sortOrder: 10,
    });
    await service.setMotivationMessageActive({
      actorId: ACTOR,
      messageId: MESSAGE_ID,
      active: false,
    });

    expect(repository.createMotivationMessage).toHaveBeenCalledWith({
      actorId: ACTOR,
      id: MESSAGE_ID,
      message: "Keep going",
      sortOrder: 10,
      createdAt: NOW_ISO,
    });
    expect(repository.setMotivationMessageActive).toHaveBeenCalledWith(
      ACTOR,
      MESSAGE_ID,
      false,
      NOW_ISO,
    );
  });

  it("reports a missing track or message when a toggle changes nothing", async () => {
    const { service } = createService({
      setMusicTrackActive: vi.fn(async () => false),
      setMotivationMessageActive: vi.fn(async () => false),
    });

    await expect(service.setMusicTrackActive({
      actorId: ACTOR,
      trackId: "missing-track",
      active: false,
    })).rejects.toBeInstanceOf(AdminNotFoundError);

    await expect(service.setMotivationMessageActive({
      actorId: ACTOR,
      messageId: MESSAGE_ID,
      active: false,
    })).rejects.toBeInstanceOf(AdminNotFoundError);
  });
});
