"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll-driven storytelling (GSAP ScrollTrigger).
 * Purpose: the journey narrative unfolds as the host scrolls — each beat maps
 * to a real product moment (choose → customise → check → publish → share).
 * Reduced motion: everything renders in final state immediately (no pinning,
 * no scrub); content is never hidden behind animation.
 */

const beats = [
  {
    n: "01",
    title: "Choose a design",
    body: "Five hand-built templates for weddings, engagements, birthdays and housewarmings — each tested in Tamil and English.",
    ta: "வடிவமைப்பு",
  },
  {
    n: "02",
    title: "Make it yours",
    body: "Names, ceremonies, venues, photos. Watch the guest view update live as you type — in Tamil or English.",
    ta: "தனிப்பயனாக்கு",
  },
  {
    n: "03",
    title: "Check it's right",
    body: "The health check catches missing muhurtham times, venue gaps and text overflow before your guests see them.",
    ta: "சரிபார்",
  },
  {
    n: "04",
    title: "Publish for ₹99",
    body: "One payment, one living link. Edit details after sending — the link never changes.",
    ta: "வெளியிடு",
  },
  {
    n: "05",
    title: "Guests respond",
    body: "Families RSVP together, ceremony by ceremony. You watch headcounts rise — no group-chat arithmetic.",
    ta: "பதில்கள்",
  },
];

export function StoryScroll() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (reduced) {
        // Final state, no motion: content simply visible.
        gsap.set(".story-beat", { opacity: 1, y: 0 });
        gsap.set(".story-line-fill", { scaleY: 1 });
        gsap.set(".story-statement", { opacity: 1, y: 0 });
        return;
      }

      // The spine line draws as the story scrolls (purpose: progress through the journey)
      gsap.fromTo(
        ".story-line-fill",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".story-steps",
            start: "top 70%",
            end: "bottom 60%",
            scrub: 0.6,
          },
        },
      );

      // Each beat enters as it reaches the reading zone
      gsap.utils.toArray<HTMLElement>(".story-beat").forEach((beat) => {
        gsap.fromTo(
          beat,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
            scrollTrigger: { trigger: beat, start: "top 82%", toggleActions: "play none none none" },
          },
        );
      });

      // The big statement lifts once
      gsap.fromTo(
        ".story-statement",
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: ".story-statement", start: "top 80%" },
        },
      );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="rule bg-[var(--is-color-paper-100)]" aria-label="How InviteStudio works">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
        <p className="story-statement font-display max-w-2xl text-2xl leading-snug sm:text-3xl">
          An invitation is a promise with a date, a direction and a headcount. InviteStudio
          keeps that promise current until the last guest arrives.
        </p>

        <div className="story-steps relative mt-14">
          {/* Spine */}
          <div className="absolute top-0 bottom-0 left-[13px] w-px bg-[var(--is-color-ink-800)]/12 sm:left-1/2" aria-hidden>
            <div className="story-line-fill h-full w-full origin-top bg-[var(--is-color-terracotta-600)]" />
          </div>

          <ol className="space-y-12">
            {beats.map((beat, i) => (
              <li
                key={beat.n}
                className={`story-beat relative pl-12 sm:w-1/2 sm:pl-0 ${
                  i % 2 === 0 ? "sm:pr-14 sm:text-right" : "sm:ml-auto sm:pl-14"
                }`}
              >
                <span
                  className={`absolute top-1 left-0 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--is-color-terracotta-600)] font-display text-[0.7rem] text-[var(--is-color-paper-50)] sm:left-auto ${
                    i % 2 === 0 ? "sm:-right-3.5" : "sm:-left-3.5"
                  }`}
                  aria-hidden
                >
                  {beat.n}
                </span>
                <p className="font-tamil text-xs text-[var(--is-color-ink-600)]">{beat.ta}</p>
                <h3 className="font-display mt-1 text-xl">{beat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--is-color-ink-700)]">{beat.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
