"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Scroll-driven twin architectural studio doors wrapping the Hero opening.
 * No popup modals or header replay buttons: scrolling down smoothly parts the
 * doors open to reveal the studio hero inside. Under reduced motion or no-JS,
 * the hero renders uncovered immediately.
 */
export function ScrollEntranceDoors({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    if (mq.matches) return;

    const track = trackRef.current;
    if (!track) return;

    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.25,
      onUpdate: (self) => {
        setProgress(Math.min(1, Math.max(0, self.progress / 0.65)));
      },
    });
    return () => trigger.kill();
  }, []);

  function openByScroll() {
    const track = trackRef.current;
    if (!track) return;
    const dist = Math.max(420, Math.round((track.offsetHeight - window.innerHeight) * 0.72));
    window.scrollTo({ top: dist, behavior: "smooth" });
  }

  if (reducedMotion) {
    return <>{children}</>;
  }

  const fullyOpen = progress >= 0.96;
  const slidePct = progress * 102;

  return (
    <div ref={trackRef} className="relative md:h-[155vh]">
      <div className="md:sticky md:top-16 md:flex md:min-h-[calc(100vh-4rem)] md:items-center md:overflow-hidden">
        <div className="w-full">{children}</div>

        {/* Twin architectural doors — scroll smoothly parts left & right */}
        {!fullyOpen && (
          <div
            aria-label="Architectural scroll entrance doors"
            className={`absolute inset-0 z-20 hidden overflow-hidden md:flex ${
              progress > 0.75 ? "pointer-events-none" : ""
            }`}
          >
            {/* Left door */}
            <div
              className="relative h-full w-1/2 border-r border-[#c59b3b]/60 will-change-transform"
              style={{
                transform: `translate3d(-${slidePct}%, 0, 0)`,
                background:
                  "linear-gradient(135deg, #0c291e 0%, #143d2d 65%, #091e16 100%)",
                boxShadow: "inset -16px 0 36px rgba(0, 0, 0, 0.35)",
              }}
            >
              <div className="pointer-events-none absolute inset-6 rounded-tl-[120px] border border-[#c59b3b]/40" />
              <div className="pointer-events-none absolute inset-9 rounded-tl-[108px] border border-[#c59b3b]/20" />
            </div>

            {/* Right door */}
            <div
              className="relative h-full w-1/2 border-l border-[#c59b3b]/40 will-change-transform"
              style={{
                transform: `translate3d(${slidePct}%, 0, 0)`,
                background:
                  "linear-gradient(225deg, #0c291e 0%, #143d2d 65%, #091e16 100%)",
                boxShadow: "inset 16px 0 36px rgba(0, 0, 0, 0.35)",
              }}
            >
              <div className="pointer-events-none absolute inset-6 rounded-tr-[120px] border border-[#c59b3b]/40" />
              <div className="pointer-events-none absolute inset-9 rounded-tr-[108px] border border-[#c59b3b]/20" />
            </div>

            {/* Center scroll prompt pill */}
            <div
              className="pointer-events-auto absolute inset-0 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-200"
              style={{ opacity: Math.max(0, 1 - progress * 2.4) }}
            >
              <p className="text-xs font-semibold tracking-[0.22em] text-[#e5c158] uppercase">
                InviteStudio
              </p>
              <h2 className="font-display mt-3 max-w-lg text-3xl font-bold text-white sm:text-5xl">
                Design invitations with craft. Share them live.
              </h2>
              <button
                type="button"
                onClick={openByScroll}
                className="mt-7 inline-flex items-center gap-2 rounded-full border border-[#e5c158]/80 bg-[#0c291e]/90 px-7 py-3 text-sm font-semibold tracking-wider text-white uppercase shadow-xl transition-transform hover:scale-105 hover:bg-[#14402f]"
              >
                <span>Scroll to open</span>
                <span aria-hidden="true">↓</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
