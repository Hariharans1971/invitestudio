export default function TypographyPage() {
  const scale = [
    ["xs", "0.75rem"],
    ["sm", "0.875rem"],
    ["base", "1rem"],
    ["lg", "1.125rem"],
    ["xl", "1.375rem"],
    ["2xl", "1.75rem"],
    ["3xl", "2.25rem"],
    ["4xl", "3rem"],
  ] as const;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl tracking-tight">Typography</h1>
        <p className="mt-3 text-[var(--is-color-ink-700)]">
          Three roles: display (Fraunces editorial voice), body (Inter clarity), and Tamil (Noto
          Sans Tamil with 1.9 line-height for diacritic clearance).
        </p>
      </div>

      <div className="rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-6">
        <p className="font-display text-4xl leading-tight text-[var(--is-color-maroon-800)]">Karthik &amp; Priya</p>
        <p className="font-tamil mt-3 text-lg">
          எங்கள் பெற்றோரின் ஆசியுடன், எங்கள் முகூர்த்தத்திற்கு உங்களை அன்புடன் அழைக்கிறோம்.
        </p>
      </div>

      <div className="space-y-2 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-6">
        {scale.map(([name, val]) => (
          <p key={name} style={{ fontSize: val }} className="truncate">
            <span className="font-mono text-xs text-[var(--is-color-ink-600)]">{name}</span> — Subha Muhurtham · சுப முகூர்த்தம்
          </p>
        ))}
      </div>
    </div>
  );
}
