import { z } from "zod";
import { IsoDateTimeSchema, UserIdSchema } from "@/modules/study/domain";
import { GroupIdSchema, GroupRoleSchema } from "@/modules/groups/domain";

export const AdminActionTypeSchema = z.enum([
  "group.archive",
  "group.restore",
  "music_track.create",
  "music_track.activate",
  "music_track.deactivate",
  "motivation_message.create",
  "motivation_message.activate",
  "motivation_message.deactivate",
]);

export type AdminActionType = z.infer<typeof AdminActionTypeSchema>;

export const AdminUserRowSchema = z.object({
  id: UserIdSchema,
  email: z.string(),
  displayName: z.string().nullable(),
  createdAt: IsoDateTimeSchema,
  taskCount: z.number().int().nonnegative(),
  sessionCount: z.number().int().nonnegative(),
  groupCount: z.number().int().nonnegative(),
});

export type AdminUserRow = z.infer<typeof AdminUserRowSchema>;

export const AdminGroupRowSchema = z.object({
  id: GroupIdSchema,
  name: z.string(),
  handle: z.string(),
  ownerId: UserIdSchema,
  ownerEmail: z.string(),
  memberCount: z.number().int().nonnegative(),
  createdAt: IsoDateTimeSchema,
  archivedAt: IsoDateTimeSchema.nullable(),
});

export type AdminGroupRow = z.infer<typeof AdminGroupRowSchema>;

export const AdminGroupMemberRowSchema = z.object({
  userId: UserIdSchema,
  email: z.string(),
  displayName: z.string().nullable(),
  role: GroupRoleSchema,
  joinedAt: IsoDateTimeSchema,
});

export type AdminGroupMemberRow = z.infer<typeof AdminGroupMemberRowSchema>;

export const AdminGroupDetailSchema = z.object({
  group: AdminGroupRowSchema,
  members: z.array(AdminGroupMemberRowSchema),
});

export type AdminGroupDetail = z.infer<typeof AdminGroupDetailSchema>;

export const AdminAuditRowSchema = z.object({
  id: z.string().uuid(),
  actorId: UserIdSchema,
  actorEmail: z.string(),
  action: AdminActionTypeSchema,
  targetType: z.string(),
  targetId: z.string(),
  detail: z.record(z.string(), z.unknown()),
  createdAt: IsoDateTimeSchema,
});

export type AdminAuditRow = z.infer<typeof AdminAuditRowSchema>;

export const AdminOverviewSchema = z.object({
  userCount: z.number().int().nonnegative(),
  groupCount: z.number().int().nonnegative(),
  archivedGroupCount: z.number().int().nonnegative(),
  taskCount: z.number().int().nonnegative(),
  sessionCount: z.number().int().nonnegative(),
  activeMusicTrackCount: z.number().int().nonnegative(),
  activeMessageCount: z.number().int().nonnegative(),
  recentAudit: z.array(AdminAuditRowSchema),
});

export type AdminOverview = z.infer<typeof AdminOverviewSchema>;

export const AdminMusicTrackSchema = z.object({
  id: z.string().min(1).max(64),
  title: z.string().min(1).max(120),
  artist: z.string().min(1).max(80),
  src: z.string().min(1).max(500),
  mood: z.string().min(1).max(40),
  sortOrder: z.number().int(),
  active: z.boolean(),
  createdAt: IsoDateTimeSchema,
});

export type AdminMusicTrack = z.infer<typeof AdminMusicTrackSchema>;

export const AdminMotivationMessageSchema = z.object({
  id: z.string().uuid(),
  message: z.string().min(3).max(160),
  sortOrder: z.number().int(),
  active: z.boolean(),
  createdAt: IsoDateTimeSchema,
});

export type AdminMotivationMessage = z.infer<typeof AdminMotivationMessageSchema>;

export const CreateMusicTrackInputSchema = z.object({
  actorId: UserIdSchema,
  id: z.string().trim().min(1).max(64).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and single hyphens."),
  title: z.string().trim().min(1).max(120),
  artist: z.string().trim().min(1).max(80),
  src: z.string().trim().url().max(500),
  mood: z.string().trim().min(1).max(40),
  sortOrder: z.number().int().min(-1000).max(10000).default(0),
});

export type CreateMusicTrackInput = z.infer<typeof CreateMusicTrackInputSchema>;

export const SetMusicTrackActiveInputSchema = z.object({
  actorId: UserIdSchema,
  trackId: z.string().trim().min(1).max(64),
  active: z.boolean(),
});

export type SetMusicTrackActiveInput = z.infer<typeof SetMusicTrackActiveInputSchema>;

export const CreateMotivationMessageInputSchema = z.object({
  actorId: UserIdSchema,
  message: z.string().trim().min(3).max(160),
  sortOrder: z.number().int().min(-1000).max(10000).default(0),
});

export type CreateMotivationMessageInput = z.infer<typeof CreateMotivationMessageInputSchema>;

export const SetMotivationMessageActiveInputSchema = z.object({
  actorId: UserIdSchema,
  messageId: z.string().uuid(),
  active: z.boolean(),
});

export type SetMotivationMessageActiveInput = z.infer<typeof SetMotivationMessageActiveInputSchema>;

export const ArchiveGroupInputSchema = z.object({
  actorId: UserIdSchema,
  groupId: GroupIdSchema,
});

export type ArchiveGroupInput = z.infer<typeof ArchiveGroupInputSchema>;

export const RestoreGroupInputSchema = ArchiveGroupInputSchema;
export type RestoreGroupInput = ArchiveGroupInput;
