import Link from "next/link";
import { AnimatedHeader } from "@/components/marketing/AnimatedHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";

import { Reveal } from "@/components/Reveal";

const PILLARS = [
  {tag:"Matching sets",title:"Start with a timeline",body:"Choose a celebration, a first date and the events you need. Add names in Tamil, English or both. Review suggested times in the studio before you send."},
  {tag:"Palace entrance",title:"Give your guests a door to open",body:"Preview the entrance in the studio and choose Palace doors on the published share link. Guests can scroll, tap to open or skip motion through device settings."},
  {tag:"Phone pass",title:"Keep a schedule in your photos",body:"Guests can select events and save their times and venues as an image. Calendar downloads can include an alert, and the invitation flags short gaps between venues."},
  {
    tag: "Card editor",
    title: "Click directly on the card to edit",
    body: "Click any headline, subtitle, date, or venue right on the invitation preview to customize it immediately — or compare your headline across the gallery before choosing a design.",
  },
  {
    tag: "Free downloads",
    title: "Print your whole invitation set",
    body: "Download a PNG or JPG for WhatsApp. Print every ceremony and language together, or save the set as a PDF using your browser.",
  },
  {
    tag: "One card per event",
    title: "Keep each ceremony short",
    body: "Select a ceremony and download its own card without retyping the headline.",
  },
  {
    tag: "Pre-publish check",
    title: "Catch missing venues and dates automatically",
    body: "Review dates, overlapping events, venue details, map link format and missing translations before sharing.",
  },
  {
    tag: "One living link",
    title: "Edit venues or times after sharing",
    body: "If the hall or schedule changes later, update once in your dashboard. The shared URL never changes and every guest sees the latest info.",
  },
  {
    tag: "Family RSVP",
    title: "One reply per household, zero guest logins",
    body: "Guests tap your link in any browser, submit family headcounts and meal notes in seconds, and receive a private link to change their reply.",
  },
  {tag:"Guest requests", title:"Arrange meals, stays and pickups", body:"Filter replies by ceremony and request. Share counts with vendors while keeping names and notes private."},
  {tag:"Two languages", title:"Check both versions before sending", body:"Write in English, Tamil or both. Switch the card, WhatsApp text and video preview between languages."},
  {tag:"3D invitations", title:"Send a video or an interactive card", body:"Use a single design for a still image, an animated story and a guest link. Video export requires a compatible browser."},
] as const;

export default function FeaturesPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <AnimatedHeader />
      <main id="main-content" className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <p className="eyebrow">Platform capabilities</p>
        <h1 className="font-display mt-2 text-4xl font-bold tracking-tight text-[var(--is-color-ink-950)] sm:text-5xl">
          Design a card and collect replies
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--is-color-ink-700)]">
          Design freely and download static images, or publish an interactive link with
          RSVP headcounts, Google Maps pins, and calendar files through the ₹99 test checkout.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((p, idx) => (
            <Reveal key={p.tag} delay={idx * 30}>
              <article className="h-full rounded-[16px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-0)] p-6 shadow-sm">
                <p className="eyebrow">{p.tag}</p>
                <h2 className="font-display mt-2 text-xl font-bold text-[var(--is-color-ink-950)]">{p.title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--is-color-ink-700)]">{p.body}</p>
              </article>
            </Reveal>
          ))}
        </div>

        

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href="/studio" className="atelier-button">
            Open free studio →
          </Link>
          <Link href="/showcase" className="atelier-link">
            Browse templates
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
