import type { NextConfig } from 'next';

// Accept the old Vite env names too, so the existing Vercel project settings keep working unchanged.
const pick = (k: string) => process.env[`NEXT_PUBLIC_${k}`] ?? process.env[`VITE_${k}`] ?? '';
const FIREBASE_KEYS = ['API_KEY', 'AUTH_DOMAIN', 'PROJECT_ID', 'STORAGE_BUCKET', 'MESSAGING_SENDER_ID', 'APP_ID'];

const nextConfig: NextConfig = {
  env: Object.fromEntries(FIREBASE_KEYS.map((k) => [`NEXT_PUBLIC_FIREBASE_${k}`, pick(`FIREBASE_${k}`)])),
  images: { formats: ['image/avif', 'image/webp'] },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(self)' },
        ],
      },
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
    ];
  },
};

export default nextConfig;
