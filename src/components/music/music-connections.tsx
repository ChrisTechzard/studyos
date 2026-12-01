"use client";

import { ExternalLink, Music2 } from "lucide-react";
import { Card } from "@/components/ui/card";

type Provider = {
  id: "spotify" | "apple-music";
  name: string;
  description: string;
  configured: boolean;
  setupHint: string;
  docsUrl: string;
};

const SPOTIFY_CLIENT_ID = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID;
const APPLE_MUSIC_TOKEN = process.env.NEXT_PUBLIC_APPLE_MUSIC_DEVELOPER_TOKEN;

const PROVIDERS: readonly Provider[] = [
  {
    id: "spotify",
    name: "Spotify",
    description: "Play your Spotify playlists and focus music inside StudyOS.",
    configured: Boolean(SPOTIFY_CLIENT_ID),
    setupHint:
      "Add NEXT_PUBLIC_SPOTIFY_CLIENT_ID plus a server-side OAuth token exchange and the Web Playback SDK to enable playback.",
    docsUrl: "https://developer.spotify.com/documentation/web-playback-sdk",
  },
  {
    id: "apple-music",
    name: "Apple Music",
    description: "Use MusicKit to bring your Apple Music library and study playlists into StudyOS.",
    configured: Boolean(APPLE_MUSIC_TOKEN),
    setupHint:
      "Add NEXT_PUBLIC_APPLE_MUSIC_DEVELOPER_TOKEN after creating a MusicKit identifier and private key.",
    docsUrl: "https://developer.apple.com/documentation/musickitjs",
  },
];

export function MusicConnections() {
  return (
    <Card className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
          <Music2 className="h-5 w-5 text-primary" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg font-semibold">Music connections</h2>
          <p className="text-sm text-muted-foreground">Bring your own playlists from Spotify or Apple Music.</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {PROVIDERS.map((provider) => (
          <div key={provider.id} className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="font-medium">{provider.name}</p>
              <span className={provider.configured ? "text-xs font-medium text-success" : "text-xs font-medium text-warning"}>
                {provider.configured ? "Credentials detected" : "Setup needed"}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{provider.description}</p>
            <p className="text-xs text-muted-foreground">{provider.setupHint}</p>
            <a
              href={provider.docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
            >
              Setup docs <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">
        The 30 built-in study tracks work without any setup. Spotify and Apple Music playback needs developer
        credentials, so these connections stay in setup mode until that wiring is complete.
      </p>
    </Card>
  );
}
