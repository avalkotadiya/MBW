/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  eslint: {
    // Linting runs as a dedicated CI step (`npm run lint`); don't double-run during build.
    ignoreDuringBuilds: true,
  },
  images: {
    // Shopify CDN by default; Cloudinary as an optional pluggable loader (Phase 1+).
    remotePatterns: [
      { protocol: "https", hostname: "cdn.shopify.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
};

export default nextConfig;
