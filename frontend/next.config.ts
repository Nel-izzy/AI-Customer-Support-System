/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:5678/webhook/:path*',
      },
    ];
  },
};

module.exports = nextConfig;