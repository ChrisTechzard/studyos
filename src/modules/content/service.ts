import { DEFAULT_MOTIVATION_MESSAGES } from "@/lib/content/motivation";
import { STUDY_TRACKS, type MusicTrack } from "@/lib/music/tracks";
import type { ContentRepository } from "@/modules/content/domain";

export interface ContentServiceDependencies {
  readonly repository: ContentRepository;
}

/**
 * Public content reads. Managed rows win; built-in content covers an empty
 * table or an unavailable database so the student app never loses its shell.
 */
export class ContentService {
  private readonly repository: ContentServiceDependencies["repository"];

  constructor(dependencies: ContentServiceDependencies) {
    this.repository = dependencies.repository;
  }

  async listMusicTracks(): Promise<readonly MusicTrack[]> {
    let tracks: readonly MusicTrack[] = [];

    try {
      tracks = await this.repository.listActiveMusicTracks();
    } catch {
      tracks = [];
    }

    return tracks.length > 0 ? tracks : STUDY_TRACKS;
  }

  async listMotivationMessages(): Promise<readonly string[]> {
    let messages: readonly string[] = [];

    try {
      messages = await this.repository.listActiveMotivationMessages();
    } catch {
      messages = [];
    }

    return messages.length > 0 ? messages : DEFAULT_MOTIVATION_MESSAGES;
  }
}
