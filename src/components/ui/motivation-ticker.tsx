import { Sparkles } from "lucide-react";
import { DEFAULT_MOTIVATION_MESSAGES } from "@/lib/content/motivation";

export function MotivationTicker({
  messages = DEFAULT_MOTIVATION_MESSAGES,
}: {
  readonly messages?: readonly string[];
}) {
  const items = [...messages, ...messages];

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-primary/15 bg-primary/5 py-3"
      aria-label="Motivational messages"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-background to-transparent" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-background to-transparent" aria-hidden="true" />
      <div className="flex w-max animate-ticker gap-8 px-4">
        {items.map((msg, i) => (
          <span key={`${msg}-${i}`} className="flex items-center gap-2 text-sm font-medium text-muted-foreground whitespace-nowrap">
            <Sparkles className="h-3.5 w-3.5 text-primary/70" aria-hidden="true" />
            {msg}
          </span>
        ))}
      </div>
    </div>
  );
}
