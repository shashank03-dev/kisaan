/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
    NEXT_PUBLIC_DEMO_FARM_ID: '00000000-0000-0000-0000-000000000001',
  },
};
module.exports = nextConfig;
