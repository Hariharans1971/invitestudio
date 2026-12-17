export default function AtelierGuidelines() {
  return <div className="ds-section">
    <p className="text-sm tracking-widest uppercase">Kolam &amp; Ink / Atelier edition</p>
    <h1 className="ds-h1">An invitation, not a dashboard.</h1>
    <p className="mt-4">Warm ivory, generous margins and fine rules frame the invitation itself. Maroon carries the emotional moments; terracotta marks actions; antique gold is decorative, never small body text.</p>
    <h2 className="ds-h2">Material &amp; typography</h2>
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="ds-card"><p className="font-display text-4xl">With love, always.</p><p lang="ta" className="mt-4" style={{ fontFamily: "var(--font-noto-tamil)", lineHeight: 1.9 }}>அன்புடன் அழைக்கிறோம்</p><p className="mt-4 text-sm">Fraunces display · Inter controls · Noto Sans Tamil with swap. Tamil is not tracked out or constrained to Latin line heights.</p></div>
      <div className="ds-card"><p>Paper 50: #fdfbf6</p><p>Ink 900: #1f1a14</p><p>Maroon 800: #5c1a20</p><p>Terracotta 600: #b4451f</p><p>Gold 500: #c99a3c (decoration)</p><p className="mt-4 text-sm">Existing shared tokens remain authoritative. Texture is a local SVG noise surface at 2.5% opacity.</p></div>
    </div>
    <h2 className="ds-h2">Motion choreography</h2>
    <table className="w-full text-left text-sm"><thead><tr><th>Moment</th><th>Behaviour</th></tr></thead><tbody>
      <tr><td>Action feedback</td><td>150ms, maximum 2px lift</td></tr>
      <tr><td>Palace-door entrance</td><td>4200ms 3D swing (click-center-only); 2800ms seam light glow</td></tr>
      <tr><td>Envelope flap</td><td>1100ms, hinge at top edge</td></tr>
      <tr><td>Card extraction</td><td>1450ms ease-out; unfolding follows extraction</td></tr>
      <tr><td>Guest parting gates</td><td>2200ms twin door glide + 1350ms perspective card rise</td></tr>
      <tr><td>Scroll story</td><td>GSAP scrub 0.6s, 26px paper translation; no pinning</td></tr>
      <tr><td>3D hero</td><td>On-demand frames, DPR capped at 1.75, damped pointer response (1.85)</td></tr>
    </tbody></table>
    <h2 className="ds-h2">Accessible interaction contract</h2>
    <ul className="list-disc space-y-3 pl-5">
      <li>A real button opens and returns the envelope using touch, Enter or Space. Canvas never owns the only control.</li>
      <li>No WebGL, context loss, rendering error, mobile or reduced motion: use the CSS invitation. Reduced motion changes state instantly.</li>
      <li>Story content is visible without JavaScript. Transforms decorate visible paper; they never gate reading.</li>
      <li>Mobile navigation is an inline disclosure, with aria-expanded and Escape returning focus to Menu.</li>
      <li>Palette buttons are siblings of template links; never nest interactive controls.</li>
      <li>Editor and guest surfaces have no new animation runtime. Guest pages never import marketing 3D or GSAP.</li>
    </ul>
    <h2 className="ds-h2">Responsive compositions</h2>
    <div className="grid gap-4 md:grid-cols-2"><div className="ds-card"><h3 className="font-display text-xl">Desktop / 1280px</h3><p>Two-column hero. Invitation occupies half the spread. Five-paper gallery. 100px editorial gutters.</p></div><div className="ds-card"><h3 className="font-display text-xl">Mobile / 393px</h3><p>One-column reading order. CSS envelope. Full-width paper previews. 24px page margins. No scroll trapping.</p></div></div>
    <h2 className="ds-h2">Reference ledger</h2>
    <p>Original implementation. Public references and access limitations are recorded in <code>docs/design-references.md</code>. No paid prompts, copied models or third-party illustrations.</p>
  </div>;
}
