import type {
  QueryExecutor,
  QueryResultRow,
} from "@/lib/database/query-executor";
import {
  AdminAuditRowSchema,
  AdminGroupDetailSchema,
  AdminGroupRowSchema,
  AdminMotivationMessageSchema,
  AdminMusicTrackSchema,
  AdminOverviewSchema,
  AdminUserRowSchema,
} from "@/modules/admin/domain";
import { AdminPersistenceError } from "@/modules/admin/errors";
import type { AdminRepository } from "@/modules/admin/ports";
import {
  GroupIdSchema,
  type GroupId,
  type UserId,
} from "@/modules/groups/domain";

export function createPostgresAdminRepository(execute: QueryExecutor): AdminRepository {
  return {
    async getOverview() {
      return run(async () => {
        const [counts] = await execute(
          `select
             (select count(*) from public.profiles)::int as user_count,
             (select count(*) from public.groups)::int as group_count,
             (select count(*) from public.groups where archived_at is not null)::int as archived_group_count,
             (select count(*) from public.tasks)::int as task_count,
             (select count(*) from public.study_sessions)::int as session_count,
             (select count(*) from public.music_tracks where active = true)::int as active_music_track_count,
             (select count(*) from public.motivation_messages where active = true)::int as active_message_count`,
          [],
        );
        const recentAudit = await listRecentAuditRows(execute, 10);

        return AdminOverviewSchema.parse({
          userCount: toNumber(counts?.user_count),
          groupCount: toNumber(counts?.group_count),
          archivedGroupCount: toNumber(counts?.archived_group_count),
          taskCount: toNumber(counts?.task_count),
          sessionCount: toNumber(counts?.session_count),
          activeMusicTrackCount: toNumber(counts?.active_music_track_count),
          activeMessageCount: toNumber(counts?.active_message_count),
          recentAudit,
        });
      });
    },

    async listUsers(query) {
      return run(async () => {
        const rows = await execute(
          `select p.id, p.email, p.display_name, p.created_at,
             (select count(*) from public.tasks t where t.owner_id = p.id)::int as task_count,
             (select count(*) from public.study_sessions s where s.owner_id = p.id)::int as session_count,
             (select count(*) from public.group_members m where m.user_id = p.id)::int as group_count
           from public.profiles p
           where $1 = ''
             or p.email ilike '%' || $1 || '%'
             or coalesce(p.display_name, '') ilike '%' || $1 || '%'
             or p.id::text = $1
           order by p.created_at desc
           limit 100`,
          [query],
        );

        return rows.map(mapUserRow);
      });
    },

    async listGroups(query) {
      return run(async () => {
        const rows = await execute(groupSelectSql("$1"), [query]);
        return rows.map(mapGroupRow);
      });
    },

    async getGroupDetail(groupId) {
      return run(async () => {
        const groupRows = await execute(
          groupSelectSql("$1", "where g.id = $1"),
          [groupId],
        );
        const groupRow = groupRows[0];

        if (groupRow === undefined) {
          return null;
        }

        const memberRows = await execute(
          `select m.user_id, coalesce(p.email, '') as email, p.display_name,
             m.role, m.joined_at
           from public.group_members m
           left join public.profiles p on p.id = m.user_id
           where m.group_id = $1
           order by m.joined_at asc`,
          [groupId],
        );

        return AdminGroupDetailSchema.parse({
          group: mapGroupRow(groupRow),
          members: memberRows.map((row) => ({
            userId: row.user_id,
            email: row.email,
            displayName: row.display_name ?? null,
            role: row.role,
            joinedAt: toIso(row.joined_at),
          })),
        });
      });
    },

    async archiveGroup(actorId, groupId, at) {
      return run(() => writeGroupArchive(execute, actorId, groupId, at, "archive"));
    },

    async restoreGroup(actorId, groupId, at) {
      return run(() => writeGroupArchive(execute, actorId, groupId, at, "restore"));
    },

    async listMusicTracks() {
      return run(async () => {
        const rows = await execute(
          `select id, title, artist, src, mood, sort_order, active, created_at
           from public.music_tracks
           order by sort_order asc, created_at asc`,
          [],
        );

        return rows.map((row) => AdminMusicTrackSchema.parse({
          id: row.id,
          title: row.title,
          artist: row.artist,
          src: row.src,
          mood: row.mood,
          sortOrder: toNumber(row.sort_order),
          active: row.active === true,
          createdAt: toIso(row.created_at),
        }));
      });
    },

    async createMusicTrack(track) {
      await run(async () => {
        await execute(
          `with inserted as (
             insert into public.music_tracks (id, title, artist, src, mood, sort_order, active, created_at)
             values ($2, $3, $4, $5, $6, $7, true, $8)
             returning id
           ), audited as (
             insert into public.admin_audit_log (actor_id, action, target_type, target_id, detail)
             select $1, 'music_track.create', 'music_track', id,
               jsonb_build_object('title', $3)
             from inserted
             returning id
           )
           select id from inserted`,
          [
            track.actorId,
            track.id,
            track.title,
            track.artist,
            track.src,
            track.mood,
            track.sortOrder,
            track.createdAt,
          ],
        );
      });
    },

    async setMusicTrackActive(actorId, trackId, active, at) {
      return run(() => writeActiveToggle(execute, {
        actorId,
        table: "music_tracks",
        id: trackId,
        active,
        action: active ? "music_track.activate" : "music_track.deactivate",
        targetType: "music_track",
        at,
      }));
    },

    async listMotivationMessages() {
      return run(async () => {
        const rows = await execute(
          `select id, message, sort_order, active, created_at
           from public.motivation_messages
           order by sort_order asc, created_at asc`,
          [],
        );

        return rows.map((row) => AdminMotivationMessageSchema.parse({
          id: row.id,
          message: row.message,
          sortOrder: toNumber(row.sort_order),
          active: row.active === true,
          createdAt: toIso(row.created_at),
        }));
      });
    },

    async createMotivationMessage(message) {
      await run(async () => {
        await execute(
          `with inserted as (
             insert into public.motivation_messages (id, message, sort_order, active, created_at)
             values ($2, $3, $4, true, $5)
             returning id
           ), audited as (
             insert into public.admin_audit_log (actor_id, action, target_type, target_id, detail)
             select $1, 'motivation_message.create', 'motivation_message', id,
               jsonb_build_object('message', $3)
             from inserted
             returning id
           )
           select id from inserted`,
          [message.actorId, message.id, message.message, message.sortOrder, message.createdAt],
        );
      });
    },

    async setMotivationMessageActive(actorId, messageId, active, at) {
      return run(() => writeActiveToggle(execute, {
        actorId,
        table: "motivation_messages",
        id: messageId,
        active,
        action: active ? "motivation_message.activate" : "motivation_message.deactivate",
        targetType: "motivation_message",
        at,
      }));
    },

    async listRecentAudit(limit) {
      return run(() => listRecentAuditRows(execute, limit));
    },
  };
}

function groupSelectSql(queryParam: string, extraWhere = ""): string {
  return `select g.id, g.name, g.handle, g.owner_id,
       coalesce(p.email, '') as owner_email,
       (select count(*) from public.group_members m where m.group_id = g.id)::int as member_count,
       g.created_at, g.archived_at
     from public.groups g
     left join public.profiles p on p.id = g.owner_id
     ${extraWhere.length > 0
       ? extraWhere
       : `where ${queryParam} = ''
            or g.name ilike '%' || ${queryParam} || '%'
            or g.handle ilike '%' || ${queryParam} || '%'
            or p.email ilike '%' || ${queryParam} || '%'
            or g.id::text = ${queryParam}`}
     order by g.created_at desc
     limit 100`;
}

async function writeGroupArchive(
  execute: QueryExecutor,
  actorId: UserId,
  groupId: GroupId,
  at: string,
  mode: "archive" | "restore",
): Promise<boolean> {
  const condition = mode === "archive" ? "archived_at is null" : "archived_at is not null";
  const archivedAt = mode === "archive" ? at : null;
  const action = mode === "archive" ? "group.archive" : "group.restore";

  const rows = await execute(
    `with target as (
       update public.groups
       set archived_at = $3
       where id = $2 and ${condition}
       returning id
     ), audited as (
       insert into public.admin_audit_log (actor_id, action, target_type, target_id, detail)
       select $1, $4, 'group', id::text, jsonb_build_object('archivedAt', $3)
       from target
       returning id
     )
     select id from target`,
    [actorId, groupId, archivedAt, action],
  );

  return rows.length > 0;
}

interface ActiveToggle {
  readonly actorId: UserId;
  readonly table: "music_tracks" | "motivation_messages";
  readonly id: string;
  readonly active: boolean;
  readonly action: string;
  readonly targetType: string;
  readonly at: string;
}

async function writeActiveToggle(
  execute: QueryExecutor,
  toggle: ActiveToggle,
): Promise<boolean> {
  const rows = await execute(
    `with updated as (
       update public.${toggle.table}
       set active = $3
       where id = $2
       returning id
     ), audited as (
       insert into public.admin_audit_log (actor_id, action, target_type, target_id, detail)
       select $1, $4, $5, id::text, jsonb_build_object('active', $3)
       from updated
       returning id
     )
     select id from updated`,
    [toggle.actorId, toggle.id, toggle.active, toggle.action, toggle.targetType],
  );

  return rows.length > 0;
}

async function listRecentAuditRows(
  execute: QueryExecutor,
  limit: number,
) {
  const rows = await execute(
    `select a.id, a.actor_id, coalesce(p.email, '') as actor_email,
       a.action, a.target_type, a.target_id, a.detail, a.created_at
     from public.admin_audit_log a
     left join public.profiles p on p.id = a.actor_id
     order by a.created_at desc
     limit $1`,
    [Math.min(Math.max(limit, 1), 100)],
  );

  return rows.map((row) => AdminAuditRowSchema.parse({
    id: row.id,
    actorId: row.actor_id,
    actorEmail: row.actor_email,
    action: row.action,
    targetType: row.target_type,
    targetId: row.target_id,
    detail: toDetail(row.detail),
    createdAt: toIso(row.created_at),
  }));
}

function mapUserRow(row: QueryResultRow) {
  return AdminUserRowSchema.parse({
    id: row.id,
    email: row.email,
    displayName: row.display_name ?? null,
    createdAt: toIso(row.created_at),
    taskCount: toNumber(row.task_count),
    sessionCount: toNumber(row.session_count),
    groupCount: toNumber(row.group_count),
  });
}

function mapGroupRow(row: QueryResultRow) {
  return AdminGroupRowSchema.parse({
    id: GroupIdSchema.parse(row.id),
    name: row.name,
    handle: row.handle,
    ownerId: row.owner_id,
    ownerEmail: row.owner_email,
    memberCount: toNumber(row.member_count),
    createdAt: toIso(row.created_at),
    archivedAt: row.archived_at === null || row.archived_at === undefined
      ? null
      : toIso(row.archived_at),
  });
}

function toIso(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value === "string") {
    return new Date(value).toISOString();
  }

  throw new Error("Unexpected timestamp value.");
}

function toNumber(value: unknown): number {
  return typeof value === "number" ? value : Number(value ?? 0);
}

function toDetail(value: unknown): Record<string, unknown> {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }

  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return {};
    }
  }

  return {};
}

async function run<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof AdminPersistenceError) {
      throw error;
    }

    throw new AdminPersistenceError("Admin database operation failed.", { cause: error });
  }
}
