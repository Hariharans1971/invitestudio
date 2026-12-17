/**
 * Validate post-auth redirect targets to prevent open redirects and /auth loops.
 */
export function sanitizeRedirectPath(
  raw: string | null | undefined,
  fallback = "/dashboard",
): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }
  const pathname = trimmed.split("?")[0]?.split("#")[0] ?? "";
  if (pathname === "/auth" || pathname.startsWith("/auth/")) {
    return fallback;
  }
  return trimmed;
}
