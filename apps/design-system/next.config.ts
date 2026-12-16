import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@invitestudio/ui", "@invitestudio/tokens"],
};

export default nextConfig;
