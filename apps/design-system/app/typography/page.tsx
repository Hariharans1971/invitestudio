export default function TypographyPage() {
  return (
    <div className="ds-section">
      <h1 className="ds-h1">Typography</h1>
      <p className="mt-3 text-[var(--is-color-ink-700)]">
        Three roles: display (celebration voice), body (interface clarity), Tamil
        (first-class script with generous line-height). Font stacks come from tokens;
        next/font loads them with <code>display: swap</code> and metric-compatible fallbacks.
      </p>

      <h2 className="ds-h2">Display</h2>
      <div className="ds-card">
        <p className="font-display text-4xl leading-tight">Karthik &amp; Priya</p>
        <p className="mt-2 text-xs text-[var(--is-color-ink-600)]">Fraunces · invitation titles, hero headings</p>
      </div>

      <h2 className="ds-h2">Body</h2>
      <div className="ds-card">
        <p className="text-base leading-relaxed">
          The invitation stays alive until the last guest arrives. Families RSVP together,
          venues update without re-sending, and headcounts reach the caterer accurately.
        </p>
        <p className="mt-2 text-xs text-[var(--is-color-ink-600)]">Inter · interface and guest body text</p>
      </div>

      <h2 className="ds-h2">Tamil</h2>
      <div className="ds-card">
        <p className="font-tamil text-lg">
          எங்கள் பெற்றோரின் ஆசியுடன், எங்கள் முகூர்த்தத்திற்கு உங்களை அழைக்கிறோம்.
        </p>
        <p className="mt-2 text-xs text-[var(--is-color-ink-600)]">
          Noto Sans Tamil · line-height 1.9 to prevent clipping of Tamil ascenders/descenders.
          Health check HC-10 measures overflow per template.
        </p>
      </div>

      <h2 className="ds-h2">Scale</h2>
      <div className="ds-card space-y-2">
        {(["xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl"] as const).map((size) => (
          <p key={size} style={{ fontSize: `var(--is-font-size-${size}, ${tokens_size(size)})` }} className="truncate">
            <span className="font-mono text-xs text-[var(--is-color-ink-600)]">{size}</span> — The quick brown fox Tamil கழுதை
          </p>
        ))}
      </div>
    </div>
  );
}

function tokens_size(size: string): string {
  const map: Record<string, string> = {
    xs: "0.75rem", sm: "0.875rem", base: "1rem", lg: "1.125rem",
    xl: "1.375rem", "2xl": "1.75rem", "3xl": "2.25rem", "4xl": "3rem",
  };
  return map[size] ?? "1rem";
}
