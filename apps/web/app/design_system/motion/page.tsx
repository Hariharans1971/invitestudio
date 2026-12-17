export default function MotionPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl tracking-tight">Motion</h1>
        <p className="mt-3 text-[var(--is-color-ink-700)]">
          Motion marks ceremonial moments — unsealing doors, drawing kolam crests, flipping card
          inserts — and collapses gracefully under <code>prefers-reduced-motion: reduce</code>.
        </p>
      </div>

      <div className="space-y-2 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-6 text-sm">
        <p><code>--is-motion-duration-fast: 150ms</code> — button press &amp; swatch feedback</p>
        <p><code>--is-motion-duration-normal: 250ms</code> — panels &amp; modals</p>
        <p><code>4200ms</code> — website palace-door entrance swing (click-center-only)</p>
        <p><code>2200ms</code> — guest invitation parting ceremonial gates + <code>1350ms</code> card rise</p>
        <p><code>1500ms</code> — SVG kolam &amp; crest stroke-draw (`is-kolam-draw`)</p>
      </div>
    </div>
  );
}
