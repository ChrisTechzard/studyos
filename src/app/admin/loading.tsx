export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-live="polite">
      <div className="space-y-2">
        <div className="h-3 w-20 rounded-full bg-muted" />
        <div className="h-8 w-64 max-w-full rounded-xl bg-muted" />
        <div className="h-4 w-80 max-w-full rounded-lg bg-muted/80" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-24 rounded-2xl border border-border/60 bg-surface/50" />
        ))}
      </div>
      <div className="h-72 rounded-2xl border border-border/60 bg-surface/50" />
      <span className="sr-only">Loading admin page</span>
    </div>
  );
}
