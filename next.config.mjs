/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      { source: "/seller", destination: "/manage", permanent: false },
      { source: "/admin", destination: "/manage", permanent: false },
    ];
  },
};

export default nextConfig;
