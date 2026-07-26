import type { NextConfig } from "next";

/**
 * The Content Security Policy is NOT set here — it needs a fresh nonce per
 * request, so it lives in proxy.ts. Everything below is static and safe to
 * serve from the edge.
 */
const nextConfig: NextConfig = {
  // Do not advertise the framework to anyone scanning.
  poweredByHeader: false,

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          {
            // Only honoured over HTTPS, so it is inert in local development.
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
      {
        // A personal data export must never be cached by a proxy or CDN.
        source: "/api/export",
        headers: [{ key: "Cache-Control", value: "no-store, private" }],
      },
    ];
  },
};

export default nextConfig;
