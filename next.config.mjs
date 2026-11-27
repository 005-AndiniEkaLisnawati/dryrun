/** @type {import('next').NextConfig} */
const nextConfig = {
  // Route dinamis (/quiz, /session, …) membaca materi via fs saat runtime,
  // jadi pastikan folder content/ ikut dibundel ke server (mis. Vercel).
  outputFileTracingIncludes: {
    '/*': ['./content/**/*', './examples/**/*'],
  },
  experimental: {
    agentFeedback: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
