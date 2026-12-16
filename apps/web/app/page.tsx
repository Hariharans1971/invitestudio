import Link from "next/link";
import { Envelope3D } from "@/components/Envelope3D";
import { Reveal } from "@/components/Reveal";

const steps = [
  {
    n: "01",
    title: "Choose a design",
    body: "Five hand-built templates for weddings, engagements, birthdays and housewarmings — each tested in Tamil and English.",
  },
  {
    n: "02",
    title: "Make it yours",
    body: "Edit names, ceremonies, venues and photos in a clean form editor. Switch designs anytime without re-entering anything.",
  },
  {
    n: "03",
    title: "Check it's right",
    body: "The invitation health check catches missing muhurtham times, venue gaps and text overflow before your guests see them.",
  },
  {
    n: "04",
    title: "Publish for ₹99",
    body: "One payment, one living link. Edit details after sending — the link never changes. Guests RSVP in seconds, no app.",
  },
];

const features = [
  {
    title: "One link in Tamil, English or both",
    body: "Guests read the invitation in the language they choose. No separate PDFs, no translated screenshots.",
  },
  {
    title: "Family RSVP, counted properly",
    body: "One response covers the whole family, with attendance per ceremony — muhurtham for four, reception for three.",
  },
  {
    title: "Live updates, stable link",
    body: "Change a venue at 6 AM on the day. Everyone who has the link sees the update. No re-sending cards.",
  },
  {
    title: "Heads-up, not guesswork",
    body: "Your dashboard shows per-ceremony headcounts you can hand straight to the caterer.",
  },
];

export default function landing() {
  return (
    <div>
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--is-color-ink-800)]/10 bg-[var(--is-color-paper-50)]/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" className="font-display text-xl tracking-tight">
            Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-[var(--is-color-ink-700)] sm:flex" aria-label="Main">
            <Link href="/templates" className="hover:text-[var(--is-color-ink-950)]">Templates</Link>
            <Link href="/how-it-works" className="hover:text-[var(--is-color-ink-950)]">How it works</Link>
            <Link href="/pricing" className="hover:text-[var(--is-color-ink-950)]">Pricing</Link>
            <Link href="/faq" className="hover:text-[var(--is-color-ink-950)]">FAQ</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/auth" className="hidden text-sm text-[var(--is-color-ink-700)] hover:text-[var(--is-color-ink-950)] sm:block">
              Sign in
            </Link>
            <Link
              href="/create"
              className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-2 text-sm font-medium text-[var(--is-color-paper-50)] transition-colors hover:bg-[var(--is-color-terracotta-500)]"
            >
              Create invitation
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="kolam-dots relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:py-24 lg:grid-cols-2">
          <div>
            <p className="text-sm font-medium tracking-[0.2em] text-[var(--is-color-terracotta-600)] uppercase">
              தமிழ் &amp; English · one link
            </p>
            <h1 className="font-display mt-4 text-4xl leading-[1.1] tracking-tight text-[var(--is-color-ink-950)] sm:text-6xl">
              The invitation that stays alive until the last guest arrives.
            </h1>
            <p className="mt-6 max-w-md text-lg text-[var(--is-color-ink-700)]">
              A beautiful digital invitation for Indian celebrations — with family RSVP,
              live venue updates and a health check that catches mistakes before your
              guests do. ₹99 once. No app for anyone.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/create"
                className="rounded-[8px] bg-[var(--is-color-ink-900)] px-6 py-3 text-[0.95rem] font-medium text-[var(--is-color-paper-50)] transition-colors hover:bg-[var(--is-color-ink-800)]"
              >
                Start creating — free
              </Link>
              <Link href="/templates" className="text-[0.95rem] font-medium text-[var(--is-color-terracotta-600)] underline-offset-4 hover:underline">
                Browse templates →
              </Link>
            </div>
            <p className="mt-6 text-sm text-[var(--is-color-ink-600)]">
              Free to customise and preview. Pay only when you publish.
            </p>
          </div>
          <div className="relative">
            <Envelope3D />
            <p className="mt-6 text-center text-xs text-[var(--is-color-ink-600)]">
              Tap the envelope — this is the kind of opening your guests will see.
            </p>
          </div>
        </div>
      </section>

      {/* Storytelling: the problem */}
      <section className="rule">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <Reveal>
            <p className="font-display max-w-2xl text-2xl leading-snug text-[var(--is-color-ink-900)] sm:text-3xl">
              A wedding invitation is not a poster. It is a schedule, a direction,
              a headcount for the caterer — and it usually lives as an image in a
              WhatsApp group.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {[
              ["The image problem", "Names change. Venues move. Times shift. A JPEG cannot update itself — so everyone gets the new one, again."],
              ["The reply problem", "Family replies arrive as voice notes and forwards. Counting four people for muhurtham and three for reception becomes manual arithmetic."],
              ["The language problem", "Elders read Tamil, cousins read English. Sending two versions doubles the confusion."],
            ].map(([title, body], i) => (
              <Reveal key={title} delay={i * 90}>
                <div className="rule pt-5">
                  <h3 className="font-display text-lg">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--is-color-ink-700)]">{body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="rule bg-[var(--is-color-paper-100)]">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <Reveal>
            <h2 className="font-display text-3xl tracking-tight">Built for how Indian events actually work</h2>
          </Reveal>
          <div className="mt-10 grid gap-x-10 gap-y-12 sm:grid-cols-2">
            {features.map((f, i) => (
              <Reveal key={f.title} delay={i * 70}>
                <div className="flex gap-4">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[var(--is-color-terracotta-600)]" aria-hidden />
                  <div>
                    <h3 className="font-display text-xl">{f.title}</h3>
                    <p className="mt-2 text-[0.95rem] leading-relaxed text-[var(--is-color-ink-700)]">{f.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="rule">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <Reveal>
            <h2 className="font-display text-3xl tracking-tight">From blank page to living link</h2>
          </Reveal>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 80}>
                <li className="rule pt-5">
                  <span className="font-display text-sm text-[var(--is-color-terracotta-600)]">{s.n}</span>
                  <h3 className="font-display mt-2 text-lg">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--is-color-ink-700)]">{s.body}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Pricing teaser */}
      <section className="rule bg-[var(--is-color-ink-900)] text-[var(--is-color-paper-100)]">
        <div className="mx-auto max-w-6xl px-5 py-16 text-center sm:py-20">
          <Reveal>
            <p className="text-sm tracking-[0.2em] text-[var(--is-color-gold-400)] uppercase">Transparent pricing</p>
            <h2 className="font-display mx-auto mt-4 max-w-2xl text-3xl leading-snug sm:text-4xl">
              ₹99 per published invitation. Once.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[var(--is-color-paper-300)]">
              Customising, previewing and running the health check are free.
              You pay only when you publish — and the link stays live for a year.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Link href="/create" className="rounded-[8px] bg-[var(--is-color-terracotta-500)] px-6 py-3 font-medium text-[var(--is-color-paper-50)] transition-colors hover:bg-[var(--is-color-terracotta-400)]">
                Create your invitation
              </Link>
              <Link href="/pricing" className="rounded-[8px] border border-[var(--is-color-paper-300)]/40 px-6 py-3 font-medium transition-colors hover:bg-[var(--is-color-paper-300)]/10">
                See pricing details
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="rule">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-10 text-sm text-[var(--is-color-ink-600)] sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-lg text-[var(--is-color-ink-900)]">InviteStudio</p>
            <p className="mt-1">Living invitations for Indian celebrations.</p>
          </div>
          <nav className="flex flex-wrap gap-5" aria-label="Footer">
            <Link href="/templates" className="hover:text-[var(--is-color-ink-900)]">Templates</Link>
            <Link href="/pricing" className="hover:text-[var(--is-color-ink-900)]">Pricing</Link>
            <Link href="/support" className="hover:text-[var(--is-color-ink-900)]">Support</Link>
            <Link href="/legal" className="hover:text-[var(--is-color-ink-900)]">Privacy &amp; terms</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
