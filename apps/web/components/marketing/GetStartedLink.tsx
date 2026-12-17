"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useAuth } from "@/providers/AuthProvider";

interface GetStartedLinkProps {
  children: ReactNode;
  className?: string;
  authenticatedHref?: string;
  next?: string;
}

/**
 * Directs unauthenticated visitors to sign-up/auth and authenticated hosts to the workspace.
 */
export function GetStartedLink({
  children,
  className,
  authenticatedHref = "/dashboard",
  next = "/dashboard",
}: GetStartedLinkProps) {
  const { status } = useAuth();
  const href =
    status === "authenticated"
      ? authenticatedHref
      : `/auth?mode=signup&next=${encodeURIComponent(next)}`;

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
