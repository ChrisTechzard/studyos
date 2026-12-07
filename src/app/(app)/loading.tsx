export default function AppLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-live="polite">
      <div className="space-y-2">
        <div className="h-3 w-24 rounded-full bg-muted" />
        <div className="h-8 w-72 max-w-full rounded-xl bg-muted" />
        <div className="h-4 w-96 max-w-full rounded-lg bg-muted/80" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 rounded-2xl border border-border/60 bg-surface/50" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-64 rounded-2xl border border-border/60 bg-surface/50" />
        <div className="h-64 rounded-2xl border border-border/60 bg-surface/50" />
      </div>
      <span className="sr-only">Loading page</span>
    </div>
  );
}
