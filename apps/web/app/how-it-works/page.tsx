import Link from "next/link";

const sections = [
  {
    title: "1 · Choose your design",
    body: "Pick from five templates built for weddings, engagements, birthdays and housewarmings. Every design renders Tamil and English properly — no broken glyphs, no overflow surprises.",
  },
  {
    title: "2 · Fill in the details",
    body: "A clean form editor: names, family lines, ceremonies with times and venues, up to three photographs. Watch the live preview update as you type, in mobile or desktop view.",
  },
  {
    title: "3 · Switch designs freely",
    body: "Changed your mind about the look? Switch templates without re-entering anything. Your content lives separately from the design.",
  },
  {
    title: "4 · Run the health check",
    body: "Missing muhurtham time? Venue without an address? Text overflowing in Tamil? The health check finds these before your guests do — and jumps straight to the fix.",
  },
  {
    title: "5 · Publish for ₹99",
    body: "Pay once (test mode in this build). Your invitation goes live at a private link. A test PDF invoice is generated automatically.",
  },
  {
    title: "6 · Share and relax",
    body: "Send the link on WhatsApp. Guests open it in a browser — no app, no account — and RSVP for themselves or the whole family, ceremony by ceremony.",
  },
  {
    title: "7 · Update anytime",
    body: "Venue moved? Time changed? Edit after publishing. The link stays the same, and your dashboard shows live headcounts you can hand to the caterer.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-[var(--is-color-ink-800)]/10 bg-[var(--is-color-paper-50)]/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5">
          <Link href="/" className="font-display text-xl">Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span></Link>
          <Link href="/create" className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-2 text-sm font-medium text-[var(--is-color-paper-50)]">
            Create invitation
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 py-14">
        <h1 className="font-display text-4xl tracking-tight">How it works</h1>
        <div className="mt-10 space-y-8">
          {sections.map((s) => (
            <section key={s.title} className="rule pt-6">
              <h2 className="font-display text-xl">{s.title}</h2>
              <p className="mt-2 leading-relaxed text-[var(--is-color-ink-700)]">{s.body}</p>
            </section>
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link href="/create" className="inline-block rounded-[8px] bg-[var(--is-color-ink-900)] px-8 py-3 font-medium text-[var(--is-color-paper-50)]">
            Try it — customising is free
          </Link>
        </div>
      </main>
    </div>
  );
}
