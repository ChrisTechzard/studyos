import { z } from "zod";
import type { MusicTrack } from "@/lib/music/tracks";

export const MusicTrackRowSchema = z.object({
  id: z.string().min(1).max(64),
  title: z.string().min(1).max(120),
  artist: z.string().min(1).max(80),
  src: z.string().min(1).max(500),
  mood: z.string().min(1).max(40),
});

export type MusicTrackRow = z.infer<typeof MusicTrackRowSchema>;

export const MotivationMessageRowSchema = z.object({
  id: z.string().min(1),
  message: z.string().min(1).max(160),
});

export type MotivationMessageRow = z.infer<typeof MotivationMessageRowSchema>;

export interface ContentRepository {
  listActiveMusicTracks(): Promise<readonly MusicTrack[]>;
  listActiveMotivationMessages(): Promise<readonly string[]>;
}
