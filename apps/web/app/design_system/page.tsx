export default function DesignSystemIntroPage() {
  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Kolam &amp; Ink · Design System</p>
        <h1 className="font-display mt-2 text-4xl tracking-tight">InviteStudio Design System</h1>
        <p className="mt-3 leading-relaxed text-[var(--is-color-ink-700)]">
          Foundations, tokens, greeting card architectures, and motion rules shared by the customer
          website and every invitation template. Served directly at <code>/design_system</code>{" "}
          with its own independent navigation and zero links from customer pages.
        </p>
      </div>

      <section>
        <h2 className="font-display text-2xl">Brand story</h2>
        <p className="mt-2 leading-relaxed text-[var(--is-color-ink-700)]">
          <strong>Direction: “Kolam &amp; Ink.”</strong> Indian celebrations begin with the kolam —
          a geometry of dots drawn at dawn, inviting abundance in. InviteStudio treats the digital
          invitation the same way: carved palace doors, wax-sealed envelopes, sunlit temple
          courtyards, deep maroon and antique gold accents borrowed from South Indian pathirikai
          traditions.
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl">Four invitation design systems</h2>
        <p className="mt-2 leading-relaxed text-[var(--is-color-ink-700)]">
          InviteStudio powers 80+ templates across four visual systems — Tamil Heritage, Modern
          Editorial, Joyful Celebrations, and Royal Luxury. Explore live tokens, colour swatches,
          and bilingual controls in{" "}
          <a href="/design_system/systems" className="font-medium text-[var(--is-color-terracotta-600)] underline underline-offset-4">
            4 Design Systems →
          </a>
        </p>
      </section>

      <section>
        <h2 className="font-display text-2xl">Design principles</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-[var(--is-color-ink-700)]">
          <li><strong>Craft over clutter.</strong> Clean ivory paper and deliberate ornamentation put the couple’s message first.</li>
          <li><strong>Tamil is a first-class citizen.</strong> Every template and studio preset is built bilingually, never translated as an afterthought.</li>
          <li><strong>Guest pages stay light.</strong> Pure CSS + SVG greeting cards, parting doors, petals, countdowns, and calendar exports — zero Three.js on guest routes.</li>
          <li><strong>Motion marks moments.</strong> Entrance doors open briskly on explicit center click (1.5s), envelopes unseal, and crests draw themselves — all respecting reduced motion.</li>
          <li><strong>Zero-friction studio automation.</strong> Curated bilingual presets, ceremony quick-chips, and smart auto-fill remove manual typing barriers.</li>
        </ol>
      </section>

      <section>
        <h2 className="font-display text-2xl">What lives where</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[var(--is-color-ink-700)]">
          <li><code>packages/tokens</code> — single source of truth for colour, type, space, motion (JSON + CSS variables).</li>
          <li><code>packages/ui</code> — shared React primitives (Button, Field, Input, Badge, Card).</li>
          <li><code>apps/web/components/card</code> — GreetingCard, InvitationEnvelope, CardOrnament, CardAtmosphere, LiveCountdown, CalendarActions.</li>
          <li><code>apps/web/app/design_system</code> — unified documentation mounted at <code>/design_system</code>.</li>
        </ul>
      </section>
    </div>
  );
}
