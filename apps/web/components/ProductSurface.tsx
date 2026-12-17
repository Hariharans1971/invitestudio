"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Presentation only: route state, form state and API ownership remain in pages. */
export function ProductSurface({ children }: { children: ReactNode }) {
  const route = usePathname().split("/")[1] || "home";
  return <div className="product-surface" data-surface={route}>{children}</div>;
}
