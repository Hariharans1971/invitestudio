export default function AccessibilityPage() {
  return (
    <div className="ds-section">
      <h1 className="ds-h1">Accessibility</h1>
      <p className="mt-3 text-[var(--is-color-ink-700)]">
        Target: WCAG 2.1 AA. Invitation audiences include elderly guests on modest
        phones — accessibility is a product requirement, not a checklist item.
      </p>

      <h2 className="ds-h2">Requirements in force</h2>
      <ul className="mt-2 list-disc space-y-2 pl-5 text-[var(--is-color-ink-700)]">
        <li><strong>Contrast:</strong> body text ≥ 4.5:1; enforced by health check HC-11 for custom palettes.</li>
        <li><strong>Reduced motion:</strong> global CSS override + per-component static states.</li>
        <li><strong>Keyboard:</strong> all flows completable by keyboard; visible focus rings; skip-to-content on guest pages.</li>
        <li><strong>Touch:</strong> minimum 44px targets on guest and editor controls.</li>
        <li><strong>Forms:</strong> labels bound to inputs; errors use role=alert and are announced.</li>
        <li><strong>Text-first mode:</strong> guest invitations offer a plain-text view for low-end devices and low vision.</li>
        <li><strong>Language:</strong> correct lang attributes (en / ta) so screen readers switch pronunciation.</li>
      </ul>

      <h2 className="ds-h2">Testing</h2>
      <ul className="mt-2 list-disc space-y-2 pl-5 text-[var(--is-color-ink-700)]">
        <li>axe-core runs in Playwright E2E on key routes (guest page, RSVP, editor, dashboard).</li>
        <li>Lighthouse mobile ≥ 90 is a CI gate for guest and landing routes.</li>
        <li>Manual keyboard pass is part of every milestone&rsquo;s acceptance checks.</li>
      </ul>
    </div>
  );
}
