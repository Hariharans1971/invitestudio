export default function AccessibilityPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl tracking-tight">Accessibility</h1>
      <p className="text-[var(--is-color-ink-700)]">
        Target: WCAG 2.1 AA across marketing, studio, and guest RSVP surfaces.
      </p>
      <ul className="list-disc space-y-2 pl-5 text-sm text-[var(--is-color-ink-700)]">
        <li><strong>Contrast:</strong> automatic AA foreground selection (`pickTextColor` / `bestContrastOn`) plus health check HC-11.</li>
        <li><strong>Reduced motion:</strong> entrance doors, parting gates, petals, foil sweeps, and 3D WebGL disable cleanly under OS reduced motion.</li>
        <li><strong>Keyboard &amp; screen readers:</strong> semantic tabs, labels bound to inputs, no nested buttons, and instant simple-text toggle on guest cards.</li>
        <li><strong>Automated audits:</strong> axe-core runs on 9+ routes in Playwright E2E.</li>
      </ul>
    </div>
  );
}
