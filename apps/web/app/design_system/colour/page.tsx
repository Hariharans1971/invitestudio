import { tokens } from "@invitestudio/tokens";

function SwatchGroup({ title, group }: { title: string; group: Record<string, string> }) {
  return (
    <div className="mt-6">
      <h3 className="text-xs font-semibold tracking-wider text-[var(--is-color-ink-600)] uppercase">{title}</h3>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Object.entries(group).map(([name, value]) => (
          <div key={name}>
            <div className="h-16 rounded-[10px] border border-[var(--is-color-ink-800)]/12" style={{ background: value }} />
            <p className="mt-1.5 text-xs font-medium">{name}</p>
            <p className="font-mono text-[0.65rem] text-[var(--is-color-ink-600)]">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ColourPage() {
  const c = tokens.color;
  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl tracking-tight">Colour</h1>
      <p className="text-[var(--is-color-ink-700)]">
        All colours derive from <code>@invitestudio/tokens</code>. Paper tones anchor surfaces; ink
        tones carry typography; terracotta marks primary actions; maroon, antique gold, and leaf
        frame ceremonial cards and envelopes.
      </p>
      <SwatchGroup title="Ink (text & dark surfaces)" group={c.ink as Record<string, string>} />
      <SwatchGroup title="Paper (backgrounds)" group={c.paper as Record<string, string>} />
      <SwatchGroup title="Terracotta (primary action)" group={c.terracotta as Record<string, string>} />
      <SwatchGroup title="Maroon / Gold / Leaf (ceremonial accents)" group={{ ...c.maroon, ...c.gold, ...c.leaf }} />
      <SwatchGroup title="Semantic" group={c.semantic as Record<string, string>} />
    </div>
  );
}
