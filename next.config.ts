import type { NextConfig } from "next";
import withSerwist from "@serwist/next";

const nextConfig: NextConfig = {
  turbopack: {},
  reactCompiler: true,
  async headers() {
    return ["/download/:path*", "/api/download/:path*"].map((source) => ({
      source,
      headers: [
        { key: "Cache-Control", value: "private, no-store" },
        { key: "Referrer-Policy", value: "no-referrer" },
      ],
    }));
  },
  allowedDevOrigins: ["192.168.89.30", "192.168.1.71"],
  experimental: {
    agentUpgrade: "security",
  },
};

export default withSerwist({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
})(nextConfig);
