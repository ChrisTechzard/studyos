import type { QueryExecutor, QueryResultRow } from "@/lib/database/query-executor";
import type { MusicTrack } from "@/lib/music/tracks";
import {
  MotivationMessageRowSchema,
  MusicTrackRowSchema,
  type ContentRepository,
} from "@/modules/content/domain";

export function createPostgresContentRepository(execute: QueryExecutor): ContentRepository {
  return {
    async listActiveMusicTracks(): Promise<readonly MusicTrack[]> {
      const rows = await execute(
        `select id, title, artist, src, mood
         from public.music_tracks
         where active = true
         order by sort_order asc, created_at asc`,
        [],
      );

      return rows.map(mapMusicTrack);
    },

    async listActiveMotivationMessages(): Promise<readonly string[]> {
      const rows = await execute(
        `select id, message
         from public.motivation_messages
         where active = true
         order by sort_order asc, created_at asc`,
        [],
      );

      return rows.map((row) => mapMotivationMessage(row).message);
    },
  };
}

function mapMusicTrack(row: QueryResultRow): MusicTrack {
  const result = MusicTrackRowSchema.safeParse({
    id: row.id,
    title: row.title,
    artist: row.artist,
    src: row.src,
    mood: row.mood,
  });

  if (!result.success) {
    throw new Error("Unexpected music track record.");
  }

  return result.data;
}

function mapMotivationMessage(row: QueryResultRow) {
  const result = MotivationMessageRowSchema.safeParse({
    id: row.id,
    message: row.message,
  });

  if (!result.success) {
    throw new Error("Unexpected motivation message record.");
  }

  return result.data;
}
