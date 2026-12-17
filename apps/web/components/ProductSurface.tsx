"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AuthProvider } from "@/providers/AuthProvider";

/** Presentation + shared auth state wrapper; API ownership remains in feature pages/hooks. */
export function ProductSurface({ children }: { children: ReactNode }) {
  const route = usePathname().split("/")[1] || "home";
  return (
    <AuthProvider>
      <div className="product-surface" data-surface={route}>{children}</div>
    </AuthProvider>
  );
}
