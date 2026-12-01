import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,

  // Preview images draw the verse in Spectral, read from disk at request time
  outputFileTracingIncludes: {
    "/**/*": ["./assets/fonts/**/*"],
  },

  async headers() {
    return [
      // Every page except the widget may only be framed by this site
      {
        source: "/((?!embed$|embed/).*)",
        headers: [
          ...securityHeaders,
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
        ],
      },
      // The widget is meant to sit inside church and blog pages
      {
        source: "/embed",
        headers: [...securityHeaders, { key: "Content-Security-Policy", value: "frame-ancestors *" }],
      },
      // Bible text never changes, so browsers and the CDN can keep it a long time
      {
        source: "/kjv/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
