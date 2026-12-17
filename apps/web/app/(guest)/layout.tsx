import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/**
 * Lightweight guest route wrapper: never loads marketing 3D/GSAP or host workspace chrome.
 */
export default function GuestLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
