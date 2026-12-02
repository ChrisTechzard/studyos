import type { Clock, IdGenerator } from "@/lib/ports";
import type {
  AdminAuditRow,
  AdminGroupDetail,
  AdminGroupRow,
  AdminMotivationMessage,
  AdminMusicTrack,
  AdminOverview,
  AdminUserRow,
} from "@/modules/admin/domain";
import type { GroupId, UserId } from "@/modules/groups/domain";

export interface AdminRepository {
  getOverview(): Promise<AdminOverview>;
  listUsers(query: string): Promise<readonly AdminUserRow[]>;
  listGroups(query: string): Promise<readonly AdminGroupRow[]>;
  getGroupDetail(groupId: GroupId): Promise<AdminGroupDetail | null>;
  archiveGroup(actorId: UserId, groupId: GroupId, at: string): Promise<boolean>;
  restoreGroup(actorId: UserId, groupId: GroupId, at: string): Promise<boolean>;
  listMusicTracks(): Promise<readonly AdminMusicTrack[]>;
  createMusicTrack(track: {
    readonly actorId: UserId;
    readonly id: string;
    readonly title: string;
    readonly artist: string;
    readonly src: string;
    readonly mood: string;
    readonly sortOrder: number;
    readonly createdAt: string;
  }): Promise<void>;
  setMusicTrackActive(actorId: UserId, trackId: string, active: boolean, at: string): Promise<boolean>;
  listMotivationMessages(): Promise<readonly AdminMotivationMessage[]>;
  createMotivationMessage(message: {
    readonly actorId: UserId;
    readonly id: string;
    readonly message: string;
    readonly sortOrder: number;
    readonly createdAt: string;
  }): Promise<void>;
  setMotivationMessageActive(actorId: UserId, messageId: string, active: boolean, at: string): Promise<boolean>;
  listRecentAudit(limit: number): Promise<readonly AdminAuditRow[]>;
}

export interface AdminServiceDependencies {
  readonly repository: AdminRepository;
  readonly clock: Clock;
  readonly idGenerator: IdGenerator;
}
