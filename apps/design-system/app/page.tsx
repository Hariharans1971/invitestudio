export default function IntroPage() {
  return (
    <div className="ds-section">
      <h1 className="ds-h1">InviteStudio Design System</h1>
      <p className="mt-3 leading-relaxed text-[var(--is-color-ink-700)]">
        Foundations, tokens and components shared by the customer website and every
        invitation template. This application is standalone: it has its own navigation
        and development URL (port 3001) and is never linked from the customer website.
      </p>

      <h2 className="ds-h2">Brand story</h2>
      <p className="leading-relaxed text-[var(--is-color-ink-700)]">
        <strong>Direction: “Kolam &amp; Ink.”</strong> Indian celebrations begin with the
        kolam — a geometry of dots drawn at dawn, inviting abundance in. InviteStudio
        treats the digital invitation the same way: a considered, living threshold that
        guests step through. Rice-paper backgrounds, deep ink text, terracotta and gold
        accents borrowed from pathirikai printing traditions. Every visual choice marks
        respect for the occasion; nothing decorates without meaning.
      </p>

      <h2 className="ds-h2">Design principles</h2>
      <ol className="mt-2 list-decimal space-y-2 pl-5 text-[var(--is-color-ink-700)]">
        <li><strong>Craft over decoration.</strong> If an element does not carry meaning, remove it.</li>
        <li><strong>Tamil is a first-class citizen.</strong> Every template is designed and tested bilingually, not translated as an afterthought.</li>
        <li><strong>Guest pages stay light.</strong> Emotion comes from typography, paper and motion — not heavyweight 3D. No Three.js on guest routes.</li>
        <li><strong>Motion marks moments.</strong> Animations exist to open, confirm or reveal — never to fill space.</li>
        <li><strong>Accessible by default.</strong> Reduced motion, keyboard paths and contrast are requirements, not features.</li>
      </ol>

      <h2 className="ds-h2">What lives where</h2>
      <ul className="mt-2 list-disc space-y-2 pl-5 text-[var(--is-color-ink-700)]">
        <li><code>packages/tokens</code> — single source of truth for colour, type, space, motion (JSON + CSS variables).</li>
        <li><code>packages/ui</code> — shared React primitives (Button, Field, Input, Badge, Card) consumed by both apps.</li>
        <li>This app — documentation, usage examples and playgrounds.</li>
      </ul>
      <p className="mt-4 text-sm text-[var(--is-color-ink-600)]">
        Final fonts, palettes and the three original visual directions are selected in the
        design phase; this system documents the working direction until then.
      </p>
    </div>
  );
}
