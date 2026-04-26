import type { NextConfig } from "next";

const r2Hostname = process.env.R2_PUBLIC_URL
  ? new URL(process.env.R2_PUBLIC_URL).hostname
  : 'pub-73a1afdeb52c4e0e8d47541065a01f0e.r2.dev';

const nextConfig: NextConfig = {
  /* config options here */
  output: 'standalone',
  allowedDevOrigins: process.env.ALLOWED_DEV_ORIGINS ? process.env.ALLOWED_DEV_ORIGINS.split(',') : ['203.150.191.72', 'https://staging-backoffice.barefootinc.co.th'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: r2Hostname,
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;