export default function SpacingPage() {
  const spaces = [
    ["1", "0.25rem"],
    ["2", "0.5rem"],
    ["3", "0.75rem"],
    ["4", "1rem"],
    ["6", "1.5rem"],
    ["8", "2rem"],
    ["12", "3rem"],
    ["16", "4rem"],
  ] as const;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl tracking-tight">Spacing &amp; layout</h1>
        <p className="mt-3 text-[var(--is-color-ink-700)]">
          4px-based spacing scale, 12-column editorial spreads on desktop, and single-column
          mobile-first greeting cards on guest pages.
        </p>
      </div>

      <div className="space-y-3 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-6">
        {spaces.map(([token, value]) => (
          <div key={token} className="flex items-center gap-4">
            <span className="w-16 font-mono text-xs text-[var(--is-color-ink-600)]">space-{token}</span>
            <div className="h-3 rounded-sm bg-[var(--is-color-terracotta-500)]" style={{ width: value }} />
            <span className="font-mono text-xs text-[var(--is-color-ink-600)]">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
