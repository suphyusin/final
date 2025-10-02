/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: '/fin',
  experimental: {
    instrumentationHook: true,
  },
};

export default nextConfig;
