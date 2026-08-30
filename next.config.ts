import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    // Agents often ask for the repo path rather than the served path.
    return [{ source: "/public/llms.txt", destination: "/llms.txt" }];
  },
};

export default nextConfig;
