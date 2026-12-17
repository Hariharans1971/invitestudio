import type { Metadata } from "next";
import { Fraunces, Inter, Noto_Sans_Tamil } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const notoTamil = Noto_Sans_Tamil({ subsets: ["tamil"], variable: "--font-noto-tamil", display: "swap", weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "InviteStudio Design System",
  description: "Standalone design system documentation — tokens, components, motion, accessibility.",
};

const nav = [
  { href: "/systems", label: "4 Design systems" },
  { href: "/atelier", label: "Atelier direction" },
  { href: "/", label: "Introduction" },
  { href: "/colour", label: "Colour" },
  { href: "/typography", label: "Typography" },
  { href: "/spacing", label: "Spacing & layout" },
  { href: "/components", label: "Components" },
  { href: "/motion", label: "Motion" },
  { href: "/accessibility", label: "Accessibility" },
  { href: "/templates", label: "Template guidelines" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} ${notoTamil.variable}`}>
      <body className="is-body antialiased">
        <div className="flex min-h-screen flex-col md:flex-row">
          {/* Independent design-system navigation — never appears in customer-facing nav */}
          <aside className="top-0 shrink-0 overflow-y-auto border-r border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-100)] p-5 md:sticky md:h-screen md:w-56">
            <p className="font-display text-lg">
              Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span>
            </p>
            <p className="mt-0.5 text-[0.65rem] tracking-[0.2em] text-[var(--is-color-ink-600)] uppercase">Design system</p>
            <nav className="mt-6 flex flex-col gap-1" aria-label="Design system sections">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-[6px] px-3 py-1.5 text-sm text-[var(--is-color-ink-700)] hover:bg-[var(--is-color-paper-200)] hover:text-[var(--is-color-ink-950)]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <p className="mt-8 text-[0.65rem] leading-relaxed text-[var(--is-color-ink-500)]">
              Internal tooling. Not linked from the customer website.
            </p>
          </aside>
          <main className="min-w-0 flex-1 px-5 py-10 md:px-10">{children}</main>
        </div>
      </body>
    </html>
  );
}
