import type { NextConfig } from "next";

const buildContentSecurityPolicyHeader = (frameSources?: string[]): string => {
  return `
      default-src 'self';
      script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""};
      style-src 'self' 'unsafe-inline';
      img-src 'self' blob: data:;
      font-src 'self';
      object-src 'none';
      base-uri 'self';
      frame-src ${frameSources ? frameSources.join(" ") : "'none'"};
      form-action 'self';
      frame-ancestors 'none';
      upgrade-insecure-requests;
  `
    .replace(/\s{2,}/g, " ")
    .trim();
};

const nextConfig: NextConfig = {
  /* config options here */
  compress: true,
  output: "standalone",
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  cacheLife: {
    catalog: {
      stale: 60 * 60, // 1h in client router
      revalidate: 60 * 60 * 24, // 24h SWR on server
      expire: 60 * 60 * 24 * 7, // 7d max expiration
    },
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "radix-ui", "@tanstack/react-query"],
    serverActions: {
      allowedOrigins: ["plataforma.ulivre.dev"],
    },
  },
  async headers() {
    return [
      {
        source: "/favicon.ico",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Content-Security-Policy",
            value: buildContentSecurityPolicyHeader(["https://www.youtube.com"]),
          },
          {
            key: "Permissions-Policy",
            value: "camera=(); battery=(); geolocation=(); microphone=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
