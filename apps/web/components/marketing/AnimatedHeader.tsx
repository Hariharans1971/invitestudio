"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useScroll, useSpring, useMotionValueEvent } from "motion/react";
import { useAuth } from "@/providers/AuthProvider";

const PUBLIC_NAV = [
  ["/", "Home"],

  ["/showcase", "Templates"],
  ["/story", "3D stories"],
  ["/features", "Features"],
  ["/pricing", "Pricing"],
  ["/faq", "FAQ"],
] as const;

/**
 * Clean studio navigation: distinct Sign in vs Open Free Studio actions,
 * scroll-progress hairline, zero duplicate auth links.
 */
export function AnimatedHeader() {
  const pathname = usePathname();
  const { status } = useAuth();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30, mass: 0.4 });
  const [condensed, setCondensed] = useState(false);
  const [menu, setMenu] = useState(false);

  useMotionValueEvent(scrollYProgress, "change", () => {
    setCondensed(window.scrollY > 32);
  });

  const isAuthenticated = status === "authenticated";

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-[var(--is-color-paper-0)] transition-[height,border-color,box-shadow] duration-200 ${
        condensed
          ? "h-14 border-[var(--is-color-paper-200)] shadow-sm"
          : "h-16 border-[var(--is-color-paper-200)]"
      }`}
    >
      <a className="skip-link" href="#main-content">Skip to content</a>
      <motion.div
        className="absolute inset-x-0 top-0 h-0.5 origin-left bg-[var(--is-color-terracotta-600)]"
        style={{ scaleX: progress }}
        aria-hidden
      />
      <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
        <Link href="/" className="font-display shrink-0 text-xl font-bold tracking-tight text-[var(--is-color-ink-950)]">
          Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span>
        </Link>

        <nav className="hidden items-center gap-6 text-[15px] text-[var(--is-color-ink-700)] lg:flex" aria-label="Main">
          {PUBLIC_NAV.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={`whitespace-nowrap transition-colors hover:text-[var(--is-color-ink-950)] ${
                pathname === href ? "font-semibold text-[var(--is-color-terracotta-600)]" : "font-medium"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            className="mobile-menu-toggle rounded-[8px] border border-[var(--is-color-paper-200)] lg:hidden"
            aria-expanded={menu}
            aria-controls="mobile-navigation"
            onClick={() => setMenu((v) => !v)}
          >
            Menu
          </button>

          {isAuthenticated ? (
            <>
              <Link
                href="/dashboard"
                className="hidden rounded-[8px] border border-[var(--is-color-paper-300)] px-3.5 py-2 text-sm font-semibold text-[var(--is-color-ink-900)] transition-colors hover:bg-[var(--is-color-paper-100)] sm:inline-flex"
              >
                Dashboard
              </Link>
              <Link
                href="/create"
                className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-2 py-2 text-sm font-semibold text-white sm:px-4 transition-colors hover:bg-[var(--is-color-terracotta-500)]"
              >
                Create invite
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/auth"
                className="hidden rounded-[8px] border border-[var(--is-color-paper-300)] px-3.5 py-2 text-sm font-semibold text-[var(--is-color-ink-900)] transition-colors hover:bg-[var(--is-color-paper-100)] sm:inline-flex"
              >
                Sign in
              </Link>
              <Link
                href={pathname==="/studio"?"/showcase":"/studio"}
                className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--is-color-terracotta-500)]"
              >
                {pathname==="/studio"?"All designs":"Free studio"}
              </Link>
            </>
          )}
        </div>
      </div>

      {menu && (
        <nav
          id="mobile-navigation"
          className="mobile-navigation"
          aria-label="Mobile"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setMenu(false);
              document.querySelector<HTMLButtonElement>(".mobile-menu-toggle")?.focus();
            }
          }}
        >
          {PUBLIC_NAV.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setMenu(false)}>
              {label}
            </Link>
          ))}
          <Link
            href={isAuthenticated ? "/dashboard" : "/auth"}
            onClick={() => setMenu(false)}
          >
            {isAuthenticated ? "Dashboard" : "Sign in"}
          </Link>
        </nav>
      )}
    </header>
  );
}
