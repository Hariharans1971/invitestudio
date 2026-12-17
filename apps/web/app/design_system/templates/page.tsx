export default function TemplateGuidelinesPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl tracking-tight">Template guidelines</h1>
      <p className="text-[var(--is-color-ink-700)]">
        25 original templates across 4 categories (Wedding, Engagement, Birthday, Housewarming)
        plus 1 anniversary design. Templates render over the shared bilingual content document so
        switching designs preserves every detail (FR-SWITCH-001..009).
      </p>
      <ul className="list-disc space-y-2 pl-5 text-sm text-[var(--is-color-ink-700)]">
        <li>Four layout archetypes: <code>ceremonial</code>, <code>editorial</code>, <code>minimal</code>, <code>festive</code>.</li>
        <li>Every invitation renders as a 4-card suite: Main Card, Blessings, Ceremonies, and Temple &amp; Venue Guide.</li>
        <li>Studio automation provides one-click bilingual presets, ceremony quick-chips, and smart auto-title/end-time calculation.</li>
      </ul>
    </div>
  );
}
