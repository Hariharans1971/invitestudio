import { CardCrest, WaxSeal } from "@/components/card/CardOrnament";

export default function AtelierDesignSystemPage() {
  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Kolam &amp; Ink / Atelier &amp; Greeting Cards</p>
        <h1 className="font-display mt-2 text-4xl tracking-tight">An invitation, not a dashboard.</h1>
        <p className="mt-3 text-[var(--is-color-ink-700)]">
          Warm ivory, sunlit temple architecture, and maroon pathirikai accents frame the
          invitation suite. Terracotta marks primary actions; antique gold frames ceremonial
          crests, wax seals, and foil highlights.
        </p>
      </div>

      <section>
        <h2 className="font-display text-2xl">Material &amp; ornament system</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-5">
            <p className="font-display text-3xl text-[var(--is-color-maroon-800)]">With love, always.</p>
            <p lang="ta" className="font-tamil mt-3 text-lg">
              அன்புடன் அழைக்கிறோம்
            </p>
            <p className="mt-3 text-xs text-[var(--is-color-ink-600)]">
              Fraunces display · Inter controls · Noto Sans Tamil with swap.
            </p>
          </div>
          <div className="rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-5">
            <div className="flex items-center gap-4 text-[var(--is-color-maroon-800)]">
              <CardCrest layout="ceremonial" className="h-10 w-12" />
              <CardCrest layout="ceremonial" templateId="wedding-03" className="h-10 w-14" />
              <CardCrest layout="minimal" templateId="housewarming-02" className="h-10 w-16" />
              <WaxSeal label="IS" bg="#c99a3c" fg="#5c1a20" size="md" />
            </div>
            <p className="mt-4 text-xs text-[var(--is-color-ink-600)]">
              Original inline SVG crests (Kolam rosette, Temple Gopuram, Mango-leaf Toranam) +
              embossed CSS WaxSeal.
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl">Heritage photography assets</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            ["/images/temple-gopuram.jpg", "Temple Gopuram"],
            ["/images/temple-lamps.jpg", "Brass Kuthuvilakku"],
            ["/images/kolam-courtyard.jpg", "Courtyard Kolam"],
            ["/images/mandapam-floral.jpg", "Mandapam Thoranam"],
          ].map(([src, label]) => (
            <div key={src} className="overflow-hidden rounded-[12px] border border-[var(--is-color-ink-800)]/12 bg-white p-2">
              <img src={src} alt={label} className="h-24 w-full rounded-[8px] object-cover" />
              <p className="mt-2 text-center text-xs font-medium">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl">Motion choreography</h2>
        <div className="mt-3 overflow-x-auto rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-4">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--is-color-ink-800)]/10">
                <th className="py-2 font-medium">Moment</th>
                <th className="py-2 font-medium">Behaviour</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--is-color-ink-800)]/8">
              <tr><td className="py-2">Palace-door website entrance</td><td className="py-2">Sealed until center click; 4200ms 3D swing + 2800ms seam light glow</td></tr>
              <tr><td className="py-2">Guest card parting gates</td><td className="py-2">2200ms twin door glide + 1350ms perspective card rise + staggered content</td></tr>
              <tr><td className="py-2">3D Hero envelope</td><td className="py-2">On-demand R3F frames, 1.85 damping extraction, celebratory gold motes</td></tr>
              <tr><td className="py-2">Specimen &amp; showcase cards</td><td className="py-2">CSS pointer tilt + foil light sweep + SVG kolam stroke-draw</td></tr>
              <tr><td className="py-2">Scroll storytelling</td><td className="py-2">GSAP ScrollTrigger 0.6s scrub, no opacity hiding or pinning</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
