import Link from "next/link";

const faqs = [
  ["Do my guests need an app or account?", "No. Guests open the link in any browser and respond in a few taps. No downloads, no sign-ups, no passwords (unless your host set an invitation password)."],
  ["Can the invitation be in Tamil and English together?", "Yes. Choose English, Tamil, or both. Guests see the language they pick, and you never send two versions."],
  ["What happens if a venue or time changes after sending?", "Edit the invitation — the link never changes. Everyone who has the link sees the updated details."],
  ["How does family RSVP work?", "One response can cover the whole family: the representative's name, total attendees, and how many are coming to each ceremony. The host gets exact per-ceremony headcounts."],
  ["Can I change the design after publishing?", "Yes — within the same occasion category, switching designs is free and keeps all your content. A different category means a new invitation."],
  ["What does the health check do?", "It deterministically checks for missing names, dates, venues, map links, impossible times, overlapping ceremonies, text overflow (including Tamil), low contrast and oversized photos. It cannot verify spelling or ritual order — please re-read those yourself."],
  ["How long does the invitation stay live?", "12 months from publishing, or 60 days after your final event — whichever is later."],
  ["Is this a real payment?", "Not in this build. Payments run in Razorpay TEST MODE and invoices are marked as test documents. No real money moves."],
  ["What happens to guest data?", "Only names, counts, attendance and optional wishes are collected. Data is deleted 90 days after the final event, or earlier on request. No trackers on guest pages."],
  ["Can I print it?", "Not in the MVP. InviteStudio is a living digital invitation — the link is the invitation."],
];

export default function FaqPage() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-[var(--is-color-ink-800)]/10 bg-[var(--is-color-paper-50)]/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5">
          <Link href="/" className="font-display text-xl">Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span></Link>
          <Link href="/support" className="text-sm underline-offset-4 hover:underline">Support</Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 py-14">
        <h1 className="font-display text-4xl tracking-tight">Questions, answered</h1>
        <div className="mt-10 space-y-6">
          {faqs.map(([q, a]) => (
            <section key={q} className="rule pt-5">
              <h2 className="font-display text-lg">{q}</h2>
              <p className="mt-2 leading-relaxed text-[var(--is-color-ink-700)]">{a}</p>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
