import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "InviteStudio Design System",
  description:
    "Internal design system documentation — Kolam & Ink tokens, greeting cards, motion choreography, and accessibility.",
};

const nav = [
  { href: "/design_system", label: "Introduction" },
  { href: "/design_system/systems", label: "4 Design Systems" },
  { href: "/design_system/atelier", label: "Atelier & Greeting Cards" },
  { href: "/design_system/colour", label: "Colour" },
  { href: "/design_system/typography", label: "Typography" },
  { href: "/design_system/spacing", label: "Spacing & layout" },
  { href: "/design_system/components", label: "Components" },
  { href: "/design_system/motion", label: "Motion" },
  { href: "/design_system/accessibility", label: "Accessibility" },
  { href: "/design_system/templates", label: "Template guidelines" },
];

/**
 * Isolated design-system shell served on `/design_system` (same origin & deploy).
 * Never linked from customer-facing headers or footers.
 */
export default function DesignSystemLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--is-color-paper-50)] text-[var(--is-color-ink-900)] md:flex-row">
      <aside className="top-0 shrink-0 overflow-y-auto border-r border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-100)] p-5 md:sticky md:h-screen md:w-60">
        <p className="font-display text-lg">
          Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span>
        </p>
        <p className="mt-0.5 text-[0.65rem] tracking-[0.2em] text-[var(--is-color-ink-600)] uppercase">
          Design system · /design_system
        </p>
        <nav className="mt-6 flex flex-col gap-1" aria-label="Design system sections">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-[6px] px-3 py-1.5 text-sm text-[var(--is-color-ink-700)] transition-colors hover:bg-[var(--is-color-paper-200)] hover:text-[var(--is-color-ink-950)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <p className="mt-8 text-[0.65rem] leading-relaxed text-[var(--is-color-ink-600)]">
          Standalone documentation route. Never linked from the customer navigation.
        </p>
      </aside>
      <main id="main-content" className="min-w-0 flex-1 px-6 py-10 md:px-12">
        <div className="mx-auto max-w-4xl">{children}</div>
      </main>
    </div>
  );
}
