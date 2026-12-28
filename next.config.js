/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // fonts for the link-preview image (app/[slug]/opengraph-image.tsx), read from disk at runtime
    outputFileTracingIncludes: { "/[slug]/opengraph-image": ["./assets/og/**"] },
  },
  async headers() {
    return [
      {
        // Every demo page must be excluded from indexing.
        source: "/:slug",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
      {
        source: "/compare/:slug",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
