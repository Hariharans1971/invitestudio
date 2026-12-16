import { tokens } from "@invitestudio/tokens";

function SwatchGroup({ title, group }: { title: string; group: Record<string, string> }) {
  return (
    <div className="mt-6">
      <h3 className="text-sm font-medium tracking-wide text-[var(--is-color-ink-600)] uppercase">{title}</h3>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Object.entries(group).map(([name, value]) => (
          <div key={name}>
            <div className="ds-swatch" style={{ background: value }} />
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
    <div className="ds-section">
      <h1 className="ds-h1">Colour</h1>
      <p className="mt-3 text-[var(--is-color-ink-700)]">
        All colours derive from tokens. No generic purple/blue gradients anywhere in the
        product. Paper tones are backgrounds; ink tones are text; terracotta is the single
        action accent; maroon/gold/leaf appear inside invitation templates only.
      </p>
      <SwatchGroup title="Ink (text & dark surfaces)" group={c.ink as Record<string, string>} />
      <SwatchGroup title="Paper (backgrounds)" group={c.paper as Record<string, string>} />
      <SwatchGroup title="Terracotta (primary action)" group={c.terracotta as Record<string, string>} />
      <SwatchGroup title="Maroon / Gold / Leaf (template accents)" group={{ ...c.maroon, ...c.gold, ...c.leaf }} />
      <SwatchGroup title="Semantic" group={c.semantic as Record<string, string>} />
      <div className="ds-card mt-8">
        <h3 className="text-sm font-medium">Contrast rule</h3>
        <p className="mt-1 text-sm text-[var(--is-color-ink-700)]">
          Body text must reach 4.5:1 against its background. The health check (HC-11)
          warns on custom palette combinations that fail — see the health-check rule doc.
        </p>
      </div>
    </div>
  );
}
