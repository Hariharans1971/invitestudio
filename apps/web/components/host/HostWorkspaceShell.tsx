"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";

const HOST_NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/drafts", label: "Drafts" },
  { href: "/dashboard/published", label: "Published invitations" },
  { href: "/templates", label: "Templates" },
  { href: "/create", label: "Create invitation" },
  { href: "/dashboard/guests", label: "Guest management" },
  { href: "/dashboard/analytics", label: "RSVP analytics" },
  { href: "/dashboard/orders", label: "Orders & invoices" },
  { href: "/dashboard/settings", label: "Account settings" },
] as const;

/**
 * Authenticated host workspace chrome: full-width responsive layout with crisp Coolors contrast.
 */
export function HostWorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isStudioOrCheckout =
    pathname === "/create" ||
    pathname.startsWith("/create/") ||
    pathname.startsWith("/checkout/");

  if (isStudioOrCheckout) {
    return (
      <div className="min-h-screen bg-[var(--is-color-paper-50)]">
        <div className="border-b border-[var(--is-color-paper-200)] bg-white px-4 py-2 text-xs sm:px-6">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
            <nav className="flex items-center gap-4" aria-label="Host workspace quick links">
              <Link href="/dashboard" className="font-semibold text-[var(--is-color-ink-900)] hover:underline">
                ← Dashboard
              </Link>
              <Link href="/templates" className="font-medium text-[var(--is-color-ink-700)] hover:underline">
                Templates
              </Link>
              <Link href="/dashboard/orders" className="hidden font-medium text-[var(--is-color-ink-700)] hover:underline sm:inline">
                Orders
              </Link>
            </nav>
            <div className="flex items-center gap-3">
              {user && (
                <span className="hidden font-medium text-[var(--is-color-ink-600)] sm:inline">{user.email}</span>
              )}
              <button
                type="button"
                onClick={() => void signOut("/")}
                className="font-semibold text-[var(--is-color-terracotta-600)] hover:underline"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--is-color-paper-50)]">
      <header className="sticky top-0 z-40 border-b border-[var(--is-color-paper-200)] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-15 w-full max-w-[1600px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-controls="host-mobile-nav"
              className="rounded-[8px] border border-[var(--is-color-paper-300)] px-3 py-1.5 text-xs font-semibold lg:hidden"
            >
              Menu {mobileOpen ? "−" : "+"}
            </button>
            <Link href="/dashboard" className="font-display text-xl font-bold text-[var(--is-color-ink-950)]">
              Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span>
            </Link>
            <span className="hidden rounded-full bg-[var(--is-color-paper-100)] px-3 py-0.5 text-xs font-semibold text-[var(--is-color-ink-700)] sm:inline">
              Host workspace
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            {user && (
              <span className="hidden text-xs font-medium text-[var(--is-color-ink-600)] md:inline">
                {user.email}
              </span>
            )}
            <Link
              href="/create"
              className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--is-color-terracotta-500)] sm:text-sm"
            >
              + Create invitation
            </Link>
            <button
              type="button"
              onClick={() => void signOut("/")}
              className="hidden rounded-[8px] border border-[var(--is-color-paper-300)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--is-color-ink-900)] hover:bg-[var(--is-color-paper-100)] lg:inline-flex"
            >
              Sign out
            </button>
          </div>
        </div>
        {mobileOpen && (
          <nav
            id="host-mobile-nav"
            aria-label="Host mobile navigation"
            className="border-t border-[var(--is-color-paper-200)] bg-white px-4 py-3 lg:hidden"
          >
            <ul className="grid gap-1 text-sm">
              {HOST_NAV.map((item) => {
                const active =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`block rounded-[8px] px-3 py-2 ${
                        active
                          ? "bg-[var(--is-color-terracotta-600)] font-semibold text-white"
                          : "text-[var(--is-color-ink-700)] hover:bg-[var(--is-color-paper-100)]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
              <li className="pt-2">
                <button
                  type="button"
                  onClick={() => void signOut("/")}
                  className="w-full rounded-[8px] border border-[var(--is-color-paper-300)] px-3 py-2 text-left text-sm font-semibold text-[var(--is-color-terracotta-600)]"
                >
                  Sign out
                </button>
              </li>
            </ul>
          </nav>
        )}
      </header>

      <div className="mx-auto grid w-full max-w-[1600px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <nav aria-label="Workspace navigation" className="sticky top-20 space-y-1 rounded-[14px] border border-[var(--is-color-paper-200)] bg-white p-3 shadow-sm">
            {HOST_NAV.map((item) => {
              const active =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`block rounded-[10px] px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[var(--is-color-terracotta-600)] font-semibold text-white"
                      : "text-[var(--is-color-ink-700)] hover:bg-[var(--is-color-paper-100)] hover:text-[var(--is-color-ink-950)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            {user?.is_admin && (
              <Link
                href="/admin"
                className={`block rounded-[10px] px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  pathname.startsWith("/admin")
                    ? "bg-[var(--is-color-terracotta-600)] font-semibold text-white"
                    : "text-[var(--is-color-ink-700)] hover:bg-[var(--is-color-paper-100)]"
                }`}
              >
                Admin console
              </Link>
            )}
            <div className="border-t border-[var(--is-color-paper-200)] pt-3">
              <Link
                href="/"
                className="block rounded-[10px] px-3.5 py-2 text-xs font-semibold text-[var(--is-color-ink-600)] hover:text-[var(--is-color-terracotta-600)]"
              >
                View public site ↗
              </Link>
            </div>
          </nav>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
