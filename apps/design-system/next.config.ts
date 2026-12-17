import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  distDir: process.env.INVITESTUDIO_BUILD_DIR || ".next",
  transpilePackages: ["@invitestudio/ui", "@invitestudio/tokens"],
  outputFileTracingRoot: process.cwd().replace(/[\\/]apps[\\/]design-system$/, ""),
};

export default nextConfig;
