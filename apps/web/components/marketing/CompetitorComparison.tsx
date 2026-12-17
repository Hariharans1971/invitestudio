import Link from "next/link";

const CAPABILITIES = [
  "Sealed envelope & wax seal",
  "4-insert multi-card suite",
  "Bilingual EN + தமிழ் toggle",
  "One-tap Calendar (.ics) & Google Maps",
  "Live Muhurtham countdown",
  "Family headcounts & meal/stay RSVP",
  "Guest QR check-in pass",
  "17-rule Health Check + AI proofreading",
  "Password lock & Elder High-Contrast view",
] as const;

const COMPARISON_ROWS: Array<{
  feature: string;
  invitestudio: string;
  global: string;
  staticPdf: string;
}> = [
  {
    feature: "Tamil + English bilingual typography",
    invitestudio: "First-class on every card & form",
    global: "English-only or manual fonts",
    staticPdf: "Static image text (unsearchable)",
  },
  {
    feature: "Interactive envelope + multi-card suite",
    invitestudio: "Included (Main, Blessings, Schedule, Venue)",
    global: "Available on paid tiers",
    staticPdf: "Flat PDF / image file",
  },
  {
    feature: "Family & multi-ceremony RSVP",
    invitestudio: "Per-ceremony counts, meals, stay & shuttle",
    global: "Per-person; few multi-ritual tools",
    staticPdf: "Manual WhatsApp replies",
  },
  {
    feature: "No guest login required + QR pass",
    invitestudio: "Zero login, scannable entry pass + edit link",
    global: "Often requires guest email tracking",
    staticPdf: "None",
  },
  {
    feature: "Live schedule updates after sharing",
    invitestudio: "One stable link updates instantly",
    global: "Included",
    staticPdf: "Must re-send new PDF",
  },
  {
    feature: "Deterministic Invitation Health Check",
    invitestudio: "17 checks (dates, maps, Tamil wrap, contrast)",
    global: "Not available",
    staticPdf: "Not available",
  },
  {
    feature: "Pricing",
    invitestudio: "₹99 one-time per invitation (test mode)",
    global: "$19–$49/event or per-guest coins",
    staticPdf: "Subscriptions or ₹500+ design fees",
  },
];

export function CompetitorComparison() {
  return (
    <section
      className="rule bg-[var(--is-color-paper-0)] py-20 sm:py-24"
      aria-label="How InviteStudio compares"
    >
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="eyebrow">04 / Modern craftsmanship · Built to benchmark</p>
            <h2 className="font-display mt-2 text-3xl leading-[1.15] tracking-tight sm:text-4xl">
              Stationery elegance,{" "}
              <em className="text-[var(--is-color-maroon-800)] italic font-normal">
                built for Indian celebrations.
              </em>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--is-color-ink-700)] sm:text-base">
              Everything guests expect from modern digital invitations — without English-only limits,
              per-guest coin pricing, or confusing logins.
            </p>
          </div>
          <Link href="/features" className="atelier-link">
            Explore all features →
          </Link>
        </div>

        {/* Capability pills */}
        <div className="mt-8 flex flex-wrap gap-2">
          {CAPABILITIES.map((cap) => (
            <span
              key={cap}
              className="rounded-full border border-[var(--atelier-rule)] bg-[var(--is-color-paper-50)] px-3.5 py-1.5 text-xs font-medium text-[var(--is-color-ink-800)]"
            >
              ✓ {cap}
            </span>
          ))}
        </div>

        {/* Benchmark comparison table */}
        <div
          tabIndex={0}
          role="region"
          aria-label="Feature comparison table"
          className="mt-10 overflow-x-auto rounded-[16px] border border-[var(--atelier-rule)] bg-[var(--is-color-paper-50)] shadow-[0_8px_28px_rgba(20,16,12,0.04)] focus-visible:outline-2 focus-visible:outline-[var(--is-color-maroon-800)]"
        >
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--atelier-rule)] bg-[var(--is-color-paper-100)] text-xs tracking-wider text-[var(--is-color-ink-700)] uppercase">
                <th className="px-5 py-3.5 font-semibold">Capability</th>
                <th className="px-5 py-3.5 font-semibold text-[var(--is-color-maroon-800)]">
                  InviteStudio
                </th>
                <th className="px-5 py-3.5 font-medium">Global Platforms (Paperless Post / Greenvelope / Partiful)</th>
                <th className="px-5 py-3.5 font-medium">Static PDF / Video / Canva</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--atelier-rule)]">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature} className="hover:bg-white/60">
                  <th scope="row" className="px-5 py-3.5 font-medium text-[var(--is-color-ink-950)]">
                    {row.feature}
                  </th>
                  <td className="px-5 py-3.5 font-medium text-[var(--is-color-maroon-800)]">
                    {row.invitestudio}
                  </td>
                  <td className="px-5 py-3.5 text-[var(--is-color-ink-700)]">{row.global}</td>
                  <td className="px-5 py-3.5 text-[var(--is-color-ink-600)]">{row.staticPdf}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
