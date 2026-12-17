export default function MotionPage() {
  return (
    <div className="ds-section">
      <h1 className="ds-h1">Motion</h1>
      <p className="mt-3 text-[var(--is-color-ink-700)]">
        Motion marks moments: opening an invitation, confirming a response, revealing a
        section. It never fills space. Durations and easings come from tokens.
      </p>

      <h2 className="ds-h2">Tokens</h2>
      <div className="ds-card space-y-2 text-sm">
        <p><code>--is-motion-duration-fast: 150ms</code> — hover, press feedback</p>
        <p><code>--is-motion-duration-normal: 250ms</code> — panels, modals</p>
        <p><code>--is-motion-duration-slow: 400ms</code> — product transitions; marketing paper uses a staged 600ms hinge and 900ms extraction.</p>
        <p><code>--is-motion-easing-out: cubic-bezier(0.16, 1, 0.3, 1)</code></p>
        <p><code>--is-motion-easing-in-out: cubic-bezier(0.65, 0, 0.35, 1)</code></p>
      </div>

      <h2 className="ds-h2">Principles</h2>
      <ul className="mt-2 list-disc space-y-2 pl-5 text-[var(--is-color-ink-700)]">
        <li>Every animation has a <strong>reduced-motion alternative</strong> (static or instant state). This is global CSS plus per-component logic.</li>
        <li>Guest invitations: one opening moment (CSS 3D class), skippable by tap, auto-skipped for reduced motion.</li>
        <li>Marketing site: GSAP ScrollTrigger transforms visible paper without opacity gating or pinning; each motion maps to narrative meaning.</li>
        <li>3D (Three.js/R3F) is allowed on the marketing hero only — with a capability-based fallback ladder: interactive 3D → CSS animation → static image.</li>
        <li>No animation on guest pages blocks content; RSVP is always reachable.</li>
      </ul>

      <h2 className="ds-h2">Reduced-motion demo</h2>
      <div className="ds-card">
        <p className="text-sm text-[var(--is-color-ink-700)]">
          Toggle your OS &ldquo;reduce motion&rdquo; setting and reload: transitions collapse to
          0.01ms globally (see <code>packages/ui/src/styles.css</code>).
        </p>
      </div>
    </div>
  );
}
