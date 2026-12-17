"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { Kolam } from "./Kolam";

/**
 * Interactive footer. Purpose: a calm closing beat — the kolam dot field
 * breathes once on hover (not looping), links give press feedback.
 * Reduced motion: static field, no transitions beyond color.
 */
export function SiteFooter() {
  const reduced = useReducedMotion();
  const pathname = usePathname();

  return (
    <footer className="rule relative overflow-hidden">
      <Kolam className="footer-kolam" />
      {/* Kolam dot field — subtle, purposeful texture */}
      <motion.div
        className="kolam-dots pointer-events-none absolute inset-0 opacity-40"
        aria-hidden
        initial={false}
        whileHover={reduced ? undefined : { opacity: 0.65, transition: { duration: 0.8 } }}
      />
      <div className="relative mx-auto max-w-6xl px-5 py-12">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-start">
          <div className="max-w-xs">
            <p className="font-display text-xl">
              Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--is-color-ink-600)]">
              Living invitations for Indian celebrations — Tamil &amp; English, one link,
              family RSVP.
            </p>
            <p className="font-tamil mt-3 text-sm text-[var(--is-color-ink-700)]">
              உங்கள் கொண்டாட்டத்திற்கு ஒரு வரிசை இணைப்பு.
            </p>
          </div>

          <nav className="grid grid-cols-2 gap-x-12 gap-y-2 text-sm sm:grid-cols-3" aria-label="Footer">
            {[
              { href: "/features", label: "Features" },
              { href: "/showcase", label: "Design showcase" },
              { href: "/how-it-works", label: "How it works" },
              { href: "/pricing", label: "Pricing" },
              { href: "/faq", label: "FAQ" },
              { href: "/support", label: "Support" },
              { href: "/legal", label: "Privacy & terms" },
            ].map((item) => (
              <motion.div key={item.href} whileTap={reduced ? undefined : { scale: 0.97 }}>
                <Link href={item.href} className="inline-block py-1 text-[var(--is-color-ink-700)] transition-colors hover:text-[var(--is-color-ink-950)]">
                  {item.label}
                </Link>
              </motion.div>
            ))}
          </nav>
        </div>

        <div className="rule mt-10 flex flex-col gap-2 pt-6 text-xs text-[var(--is-color-ink-600)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} InviteStudio. This build runs payments in test mode.</p>
          <div className="flex items-center gap-4">
            {pathname === "/" && (
              <button
                type="button"
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                  window.dispatchEvent(new CustomEvent("invitestudio:replay-entrance"));
                }}
                className="text-xs text-[var(--is-color-maroon-800)] underline underline-offset-4 hover:text-[var(--is-color-terracotta-600)]"
              >
                ✦ Replay door welcome
              </button>
            )}
            <p>Made with care in Chennai.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
