import type { NextConfig } from "next";

// Safe URL parsing with error handling
const getR2Hostname = (): string => {
  try {
    const r2Url = process.env.R2_PUBLIC_URL;
    if (!r2Url) {
      return 'pub-73a1afdeb52c4e0e8d47541065a01f0e.r2.dev';
    }
    // Remove quotes if present
    const cleanUrl = r2Url.replace(/^["']|["']$/g, '').trim();
    const urlObj = new URL(cleanUrl);
    return urlObj.hostname || 'pub-73a1afdeb52c4e0e8d47541065a01f0e.r2.dev';
  } catch (error) {
    console.warn('R2_PUBLIC_URL parsing failed, using default hostname');
    return 'pub-73a1afdeb52c4e0e8d47541065a01f0e.r2.dev';
  }
};

const r2Hostname = getR2Hostname();

const nextConfig: NextConfig = {
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '/backoffice',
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