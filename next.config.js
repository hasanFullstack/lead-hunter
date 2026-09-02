/** @type {import('next').NextConfig} */
const nextConfig = {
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
