import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  distDir: process.env.INVITESTUDIO_BUILD_DIR || ".next",
  transpilePackages: ["@invitestudio/ui", "@invitestudio/tokens"],
  outputFileTracingRoot: process.cwd().replace(/[\\/]apps[\\/]web$/, ""),
  async rewrites() {
    // Server-side only. Browser calls must stay same-origin (/api/*) so the
    // session cookie is first-party and SameSite=lax works; therefore the
    // proxy target uses the INTERNAL var, never NEXT_PUBLIC_API_BASE_URL.
    const api =
      process.env.API_BASE_URL_INTERNAL ??
      process.env.NEXT_PUBLIC_API_BASE_URL ??
      "http://localhost:8000";
    return [
      { source: "/api/:path*", destination: `${api}/api/:path*` },
    ];
  },
};

export default nextConfig;
