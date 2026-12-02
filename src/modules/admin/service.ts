import {
  AdminAuditRowSchema,
  AdminGroupDetailSchema,
  AdminGroupRowSchema,
  AdminMotivationMessageSchema,
  AdminMusicTrackSchema,
  AdminOverviewSchema,
  AdminUserRowSchema,
  ArchiveGroupInputSchema,
  CreateMotivationMessageInputSchema,
  CreateMusicTrackInputSchema,
  RestoreGroupInputSchema,
  SetMotivationMessageActiveInputSchema,
  SetMusicTrackActiveInputSchema,
  type AdminAuditRow,
  type AdminGroupDetail,
  type AdminGroupRow,
  type AdminMotivationMessage,
  type AdminMusicTrack,
  type AdminOverview,
  type AdminUserRow,
} from "@/modules/admin/domain";
import { AdminNotFoundError } from "@/modules/admin/errors";
import type { AdminServiceDependencies } from "@/modules/admin/ports";
import { normalizeAdminQuery, parseAdminInput } from "@/modules/admin/validation";

export class AdminService {
  private readonly repository: AdminServiceDependencies["repository"];
  private readonly clock: AdminServiceDependencies["clock"];
  private readonly idGenerator: AdminServiceDependencies["idGenerator"];

  constructor(dependencies: AdminServiceDependencies) {
    this.repository = dependencies.repository;
    this.clock = dependencies.clock;
    this.idGenerator = dependencies.idGenerator;
  }

  async getOverview(): Promise<AdminOverview> {
    return AdminOverviewSchema.parse(await this.repository.getOverview());
  }

  async listRecentAudit(limit = 10): Promise<readonly AdminAuditRow[]> {
    const entries = await this.repository.listRecentAudit(limit);
    return entries.map((entry) => AdminAuditRowSchema.parse(entry));
  }

  async listUsers(query?: string): Promise<readonly AdminUserRow[]> {
    const users = await this.repository.listUsers(normalizeAdminQuery(query));
    return users.map((user) => AdminUserRowSchema.parse(user));
  }

  async listGroups(query?: string): Promise<readonly AdminGroupRow[]> {
    const groups = await this.repository.listGroups(normalizeAdminQuery(query));
    return groups.map((group) => AdminGroupRowSchema.parse(group));
  }

  async getGroupDetail(groupId: string): Promise<AdminGroupDetail> {
    const detail = await this.repository.getGroupDetail(groupId as AdminGroupDetail["group"]["id"]);

    if (detail === null) {
      throw new AdminNotFoundError("Group not found.");
    }

    return AdminGroupDetailSchema.parse(detail);
  }

  async archiveGroup(input: unknown): Promise<void> {
    const parsed = parseAdminInput(ArchiveGroupInputSchema, input);
    const changed = await this.repository.archiveGroup(
      parsed.actorId,
      parsed.groupId,
      this.clock.now().toISOString(),
    );

    if (!changed) {
      throw new AdminNotFoundError("Group not found.");
    }
  }

  async restoreGroup(input: unknown): Promise<void> {
    const parsed = parseAdminInput(RestoreGroupInputSchema, input);
    const changed = await this.repository.restoreGroup(
      parsed.actorId,
      parsed.groupId,
      this.clock.now().toISOString(),
    );

    if (!changed) {
      throw new AdminNotFoundError("Group not found.");
    }
  }

  async listMusicTracks(): Promise<readonly AdminMusicTrack[]> {
    const tracks = await this.repository.listMusicTracks();
    return tracks.map((track) => AdminMusicTrackSchema.parse(track));
  }

  async createMusicTrack(input: unknown): Promise<void> {
    const parsed = parseAdminInput(CreateMusicTrackInputSchema, input);
    await this.repository.createMusicTrack({
      actorId: parsed.actorId,
      id: parsed.id,
      title: parsed.title,
      artist: parsed.artist,
      src: parsed.src,
      mood: parsed.mood,
      sortOrder: parsed.sortOrder,
      createdAt: this.clock.now().toISOString(),
    });
  }

  async setMusicTrackActive(input: unknown): Promise<void> {
    const parsed = parseAdminInput(SetMusicTrackActiveInputSchema, input);
    const changed = await this.repository.setMusicTrackActive(
      parsed.actorId,
      parsed.trackId,
      parsed.active,
      this.clock.now().toISOString(),
    );

    if (!changed) {
      throw new AdminNotFoundError("Music track not found.");
    }
  }

  async listMotivationMessages(): Promise<readonly AdminMotivationMessage[]> {
    const messages = await this.repository.listMotivationMessages();
    return messages.map((message) => AdminMotivationMessageSchema.parse(message));
  }

  async createMotivationMessage(input: unknown): Promise<void> {
    const parsed = parseAdminInput(CreateMotivationMessageInputSchema, input);
    await this.repository.createMotivationMessage({
      actorId: parsed.actorId,
      id: this.idGenerator.next(),
      message: parsed.message,
      sortOrder: parsed.sortOrder,
      createdAt: this.clock.now().toISOString(),
    });
  }

  async setMotivationMessageActive(input: unknown): Promise<void> {
    const parsed = parseAdminInput(SetMotivationMessageActiveInputSchema, input);
    const changed = await this.repository.setMotivationMessageActive(
      parsed.actorId,
      parsed.messageId,
      parsed.active,
      this.clock.now().toISOString(),
    );

    if (!changed) {
      throw new AdminNotFoundError("Motivation message not found.");
    }
  }
}
