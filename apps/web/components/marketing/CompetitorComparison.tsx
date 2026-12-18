import Link from "next/link";

const CAPABILITIES = [
  "Edit text directly on the card",
  "Free PNG, JPG & PDF downloads",
  "Single-language or bilingual support",
  "One-tap Calendar (.ics) & Google Maps",
  "Live time & venue updates without re-sending",
  "Family headcounts & dietary RSVP",
  "Guest QR check-in pass",
  "17-rule Pre-Publish Health Check",
  "Password protection & High-Contrast mode",
] as const;

const COMPARISON_ROWS: Array<{
  feature: string;
  invitestudio: string;
  canva: string;
  global: string;
}> = [
  {
    feature: "Design & export PNG / JPG / PDF",
    invitestudio: "Free — no login needed",
    canva: "Free (static image only)",
    global: "Paid per event / coins",
  },
  {
    feature: "Direct click-to-edit on the card",
    invitestudio: "Included in studio",
    canva: "Included",
    global: "Form-only on most tiers",
  },
  {
    feature: "Built-in RSVP & family headcounts",
    invitestudio: "One link, per-event headcounts & CSV",
    canva: "None (requires separate Google Form)",
    global: "Per-person; limited multi-event",
  },
  {
    feature: "Update venue or time after sharing",
    invitestudio: "Live link updates instantly",
    canva: "Must export & re-send new image",
    global: "Included",
  },
  {
    feature: "Google Maps pin & Calendar (.ics)",
    invitestudio: "One-tap on every invite",
    canva: "Not interactive in PNG/JPG",
    global: "Included",
  },
  {
    feature: "Pricing",
    invitestudio: "Free image download - ₹99 to publish live link",
    canva: "Free (static) / Pro subscription",
    global: "$19–$49/event or per-guest coins",
  },
];

export function CompetitorComparison() {
  return (
    <section
      className="rule bg-[var(--is-color-paper-0)] py-12 sm:py-16"
      aria-label="How InviteStudio compares"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="eyebrow">Why hosts switch from static images</p>
            <h2 className="font-display mt-1 text-3xl font-bold leading-tight tracking-tight text-[var(--is-color-ink-950)] sm:text-4xl">
              Canva stops at a picture. InviteStudio handles the event.
            </h2>
            <p className="mt-2 text-base leading-relaxed text-[var(--is-color-ink-700)]">
              Design and download your card free just like Canva — and whenever you want RSVPs,
              maps, and live updates, publish a living link for ₹99.
            </p>
          </div>
          <Link href="/studio" className="atelier-button">
            Open free studio →
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {CAPABILITIES.map((cap) => (
            <span
              key={cap}
              className="rounded-full border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-50)] px-3.5 py-1.5 text-sm font-medium text-[var(--is-color-ink-800)]"
            >
              {cap}
            </span>
          ))}
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-label="Feature comparison table"
          className="mt-8 overflow-x-auto rounded-[16px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-0)] shadow-sm focus-visible:outline-2 focus-visible:outline-[var(--is-color-terracotta-600)]"
        >
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-100)] text-xs font-semibold tracking-wider text-[var(--is-color-ink-700)] uppercase">
                <th className="px-5 py-3.5">Capability</th>
                <th className="px-5 py-3.5 text-[var(--is-color-terracotta-600)]">
                  InviteStudio
                </th>
                <th className="px-5 py-3.5">Canva / Static Image</th>
                <th className="px-5 py-3.5">Paperless Post / Greenvelope</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--is-color-paper-200)]">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature} className="hover:bg-[var(--is-color-paper-50)]">
                  <th scope="row" className="px-5 py-3.5 font-semibold text-[var(--is-color-ink-950)]">
                    {row.feature}
                  </th>
                  <td className="px-5 py-3.5 font-semibold text-[var(--is-color-terracotta-600)]">
                    {row.invitestudio}
                  </td>
                  <td className="px-5 py-3.5 text-[var(--is-color-ink-700)]">{row.canva}</td>
                  <td className="px-5 py-3.5 text-[var(--is-color-ink-700)]">{row.global}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
