import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Lalit Shirsath – Portfolio',
    short_name: 'Lalit Shirsath',
    description: 'Portfolio of Lalit Shirsath – Data Analyst & AI Developer. Includes Jack, an AI assistant.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#05070a',
    theme_color: '#05070a',
    categories: ['business', 'productivity'],
    icons: [
      { src: '/icon.png', sizes: '500x500', type: 'image/png', purpose: 'any' },
      { src: '/icon.png', sizes: '500x500', type: 'image/png', purpose: 'maskable' },
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
    shortcuts: [
      { name: 'Ask Jack (AI)', url: '/?jack=1', description: 'Chat with the AI assistant' },
      { name: 'My Corner', url: '/corner' },
      { name: 'Admin', url: '/admin' },
    ],
  };
}
