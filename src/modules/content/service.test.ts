import { describe, expect, it, vi } from "vitest";
import { DEFAULT_MOTIVATION_MESSAGES } from "@/lib/content/motivation";
import { STUDY_TRACKS } from "@/lib/music/tracks";
import type { ContentRepository } from "@/modules/content/domain";
import { ContentService } from "@/modules/content/service";

function createService(repository: Partial<ContentRepository>): ContentService {
  return new ContentService({
    repository: {
      listActiveMusicTracks: vi.fn(async () => []),
      listActiveMotivationMessages: vi.fn(async () => []),
      ...repository,
    },
  });
}

describe("ContentService", () => {
  it("returns managed tracks and messages when the tables have content", async () => {
    const managedTrack = {
      id: "managed-track",
      title: "Managed Track",
      artist: "StudyOS",
      src: "https://example.com/track.mp3",
      mood: "Calm",
    };
    const service = createService({
      listActiveMusicTracks: vi.fn(async () => [managedTrack]),
      listActiveMotivationMessages: vi.fn(async () => ["Managed message"]),
    });

    await expect(service.listMusicTracks()).resolves.toEqual([managedTrack]);
    await expect(service.listMotivationMessages()).resolves.toEqual(["Managed message"]);
  });

  it("falls back to the built-in library when the table is empty", async () => {
    const service = createService({});

    await expect(service.listMusicTracks()).resolves.toEqual(STUDY_TRACKS);
    await expect(service.listMotivationMessages()).resolves.toEqual(DEFAULT_MOTIVATION_MESSAGES);
  });

  it("falls back when the database is unavailable", async () => {
    const service = createService({
      listActiveMusicTracks: vi.fn(async () => {
        throw new Error("relation does not exist");
      }),
      listActiveMotivationMessages: vi.fn(async () => {
        throw new Error("relation does not exist");
      }),
    });

    await expect(service.listMusicTracks()).resolves.toEqual(STUDY_TRACKS);
    await expect(service.listMotivationMessages()).resolves.toEqual(DEFAULT_MOTIVATION_MESSAGES);
  });
});
