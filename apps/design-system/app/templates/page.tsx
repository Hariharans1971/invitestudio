export default function TemplateGuidelinesPage() {
  return (
    <div className="ds-section">
      <h1 className="ds-h1">Template guidelines</h1>
      <p className="mt-3 text-[var(--is-color-ink-700)]">
        A template is a renderer over the shared content document — never a container
        for its own data. This is what makes smart template switching possible
        (FR-SWITCH-001..009).
      </p>

      <h2 className="ds-h2">Rules for every template</h2>
      <ul className="mt-2 list-disc space-y-2 pl-5 text-[var(--is-color-ink-700)]">
        <li>Declare photo slots (hero / portrait / gallery), wishes support and multi-ceremony support in the registry.</li>
        <li>Provide ≥1 curated palette, ≥1 typography pair (Tamil-tested), ≥1 opening animation.</li>
        <li>Render Tamil with line-height ≥ 1.8; never clip diacritics; survive 80-character names.</li>
        <li>Work at 320px width and on desktop; single column on mobile.</li>
        <li>Respect reduced motion: opening animation collapses to a static card.</li>
        <li>Stay under the guest-route JS budget (no Three.js; CSS/Motion only).</li>
        <li>Never assume English-only content; every text slot is bilingual.</li>
      </ul>

      <h2 className="ds-h2">Current catalogue (25 templates, 4 categories)</h2>
      <ul className="mt-2 list-disc space-y-2 pl-5 text-[var(--is-color-ink-700)]">
        <li><strong>Wedding (7 + 1 anniversary)</strong> — Thiruvizha Kolam, Manjal Pathirikai, Kovil Archanai, Velli Porul, Pookkalam Cinematic, Sacred Union, Modern Editorial, Anniversary Thread.</li>
        <li><strong>Engagement (5)</strong> — Taali Tie, Contemporary Floral, Minimal Luxury, Traditional Maroon, Romantic Photography.</li>
        <li><strong>Birthday (7)</strong> — Deepavali Lights, Playful, Elegant Milestone, Kids Celebration, Modern Minimal, Photo-led, Colourful Typography.</li>
        <li><strong>Housewarming (5)</strong> — Gruhapravesam Threshold, Tamil Traditional, Contemporary Home, Floral, Minimal.</li>
      </ul>
      <p className="mt-4 text-sm text-[var(--is-color-ink-600)]">
        Final visual identities for templates are produced in the design phase from three
        original creative directions; guidelines above are binding for all of them.
      </p>
    </div>
  );
}
