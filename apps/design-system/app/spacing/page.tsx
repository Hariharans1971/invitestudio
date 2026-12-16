export default function SpacingPage() {
  const spaces = [
    ["1", "0.25rem"], ["2", "0.5rem"], ["3", "0.75rem"], ["4", "1rem"],
    ["6", "1.5rem"], ["8", "2rem"], ["12", "3rem"], ["16", "4rem"],
  ] as const;
  return (
    <div className="ds-section">
      <h1 className="ds-h1">Spacing &amp; layout</h1>
      <p className="mt-3 text-[var(--is-color-ink-700)]">
        A 4px-based scale. Layouts use a single 12-column grid with generous gutters;
        guest invitations are single-column and mobile-first by default.
      </p>
      <div className="ds-card mt-6 space-y-3">
        {spaces.map(([token, value]) => (
          <div key={token} className="flex items-center gap-4">
            <span className="w-16 font-mono text-xs text-[var(--is-color-ink-600)]">space-{token}</span>
            <div className="h-3 rounded-sm bg-[var(--is-color-terracotta-500)]" style={{ width: value }} />
            <span className="font-mono text-xs text-[var(--is-color-ink-600)]">{value}</span>
          </div>
        ))}
      </div>
      <h2 className="ds-h2">Radii</h2>
      <div className="flex gap-4">
        {(["sm", "md", "lg"] as const).map((r) => (
          <div key={r} className="text-center">
            <div className="h-16 w-16 border border-[var(--is-color-ink-800)]/25 bg-white" style={{ borderRadius: `var(--is-radius-${r})` }} />
            <p className="mt-1 font-mono text-[0.65rem]">radius-{r}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-[var(--is-color-ink-600)]">
        Avoid excessive rounded containers: cards use 14px, inputs 8px, pills only for
        chips/badges with meaning.
      </p>
    </div>
  );
}
