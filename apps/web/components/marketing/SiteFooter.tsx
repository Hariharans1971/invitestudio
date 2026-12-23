"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";

/**
 * Clean, high-contrast studio footer without decorative rangoli clutter or replay overlays.
 */
export function SiteFooter() {
  const reduced = useReducedMotion();

  return (
    <footer className="rule relative overflow-hidden bg-[var(--is-color-paper-0)]">
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-start">
          <div className="max-w-sm">
            <p className="font-display text-xl font-bold text-[var(--is-color-ink-950)]">
              Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
              Free card downloads - optional live RSVPs
            </p>
          </div>

          <nav className="grid grid-cols-2 gap-x-10 gap-y-2.5 text-sm sm:grid-cols-3" aria-label="Footer">
            {[
              { href: "/studio", label: "Free studio" },
              { href: "/palace", label: "Palace entrance" },
              { href: "/sets", label: "Card sets" },
              { href: "/planning", label: "Guest planning" },
              { href: "/showcase", label: "Templates" },
              { href: "/features", label: "Features" },
              { href: "/how-it-works", label: "How it works" },
              { href: "/pricing", label: "Pricing" },
              { href: "/faq", label: "FAQ" },
              { href: "/support", label: "Support" },
              { href: "/legal", label: "Privacy & terms" },
            ].map((item) => (
              <motion.div key={item.href} whileTap={reduced ? undefined : { scale: 0.98 }}>
                <Link
                  href={item.href}
                  className="inline-block py-1 font-medium text-[var(--is-color-ink-700)] transition-colors hover:text-[var(--is-color-terracotta-600)]"
                >
                  {item.label}
                </Link>
              </motion.div>
            ))}
          </nav>
        </div>

        <div className="rule mt-8 flex flex-col gap-2 pt-5 text-sm text-[var(--is-color-ink-600)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} InviteStudio - Razorpay test mode</p>
          <p>Free PNG &amp; PDF exports - ₹99 interactive publishing</p>
        </div>
      </div>
    </footer>
  );
}
