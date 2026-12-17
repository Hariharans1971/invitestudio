"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useScroll, useSpring, useMotionValueEvent } from "motion/react";
import { useAuth } from "@/providers/AuthProvider";
import { GetStartedLink } from "./GetStartedLink";

const PUBLIC_NAV = [
  ["/", "Home"],
  ["/features", "Features"],
  ["/showcase", "Design Showcase"],
  ["/how-it-works", "How It Works"],
  ["/pricing", "Pricing"],
  ["/faq", "FAQ"],
  ["/support", "Support"],
] as const;

/**
 * Animated public marketing navigation: scroll-progress hairline + condensing header.
 */
export function AnimatedHeader() {
  const pathname = usePathname();
  const { status } = useAuth();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30, mass: 0.4 });
  const [condensed, setCondensed] = useState(false);
  const [menu, setMenu] = useState(false);

  useMotionValueEvent(scrollYProgress, "change", () => {
    const y = window.scrollY;
    setCondensed(y > 32);
  });

  const isAuthenticated = status === "authenticated";

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-[var(--is-color-paper-50)]/92 backdrop-blur transition-[height,border-color,box-shadow] duration-300 ${
        condensed
          ? "h-13 border-[var(--is-color-ink-800)]/14 shadow-[0_4px_20px_rgba(20,16,12,0.06)]"
          : "h-16 border-[var(--is-color-ink-800)]/8"
      }`}
    >
      <a className="skip-link" href="#main-content">Skip to content</a>
      <motion.div
        className="absolute inset-x-0 top-0 h-0.5 origin-left bg-[var(--is-color-terracotta-600)]"
        style={{ scaleX: progress }}
        aria-hidden
      />
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-5">
        <Link href="/" className="font-display shrink-0 text-xl tracking-tight">
          Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span>
        </Link>
        <nav className="hidden items-center gap-5 text-sm text-[var(--is-color-ink-700)] lg:flex" aria-label="Main">
          {PUBLIC_NAV.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={`whitespace-nowrap transition-colors hover:text-[var(--is-color-ink-950)] ${
                pathname === href ? "font-medium text-[var(--is-color-ink-950)]" : ""
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-3">
          {pathname === "/" && (
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("invitestudio:replay-entrance"))}
              className="hidden rounded-full border border-[var(--is-color-maroon-800)]/25 px-3 py-1 text-xs font-medium text-[var(--is-color-maroon-800)] transition-colors hover:bg-[var(--is-color-paper-100)] xl:inline-flex"
            >
              ✦ Door intro
            </button>
          )}
          <button
            type="button"
            className="mobile-menu-toggle lg:hidden"
            aria-expanded={menu}
            aria-controls="mobile-navigation"
            onClick={() => setMenu((v) => !v)}
          >
            Menu {menu ? "−" : "+"}
          </button>
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="hidden text-sm font-medium text-[var(--is-color-ink-800)] transition-colors hover:text-[var(--is-color-ink-950)] sm:block"
            >
              Dashboard
            </Link>
          ) : (
            <Link
              href="/auth"
              className="hidden text-sm text-[var(--is-color-ink-700)] transition-colors hover:text-[var(--is-color-ink-950)] sm:block"
            >
              Sign in
            </Link>
          )}
          <GetStartedLink
            authenticatedHref="/dashboard"
            next="/dashboard"
            className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-2 text-sm font-medium text-[var(--is-color-paper-50)] transition-colors hover:bg-[var(--is-color-terracotta-500)]"
          >
            {isAuthenticated ? "Open workspace" : "Get started"}
          </GetStartedLink>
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
