import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import '@fontsource/mukta/devanagari-400.css';
import '@fontsource/mukta/devanagari-600.css';
import './globals.css';
import { SITE_URL } from '@/lib/format';

const poppins = localFont({
  src: [
    { path: '../public/fonts/poppins-latin-400-normal.woff2', weight: '400' },
    { path: '../public/fonts/poppins-latin-500-normal.woff2', weight: '500' },
    { path: '../public/fonts/poppins-latin-600-normal.woff2', weight: '600' },
    { path: '../public/fonts/poppins-latin-700-normal.woff2', weight: '700' },
  ],
  variable: '--font-poppins',
  display: 'swap',
});
const vibes = localFont({ src: '../public/fonts/great-vibes-latin-400-normal.woff2', variable: '--font-vibes', display: 'swap' });

const DESCRIPTION =
  'Official website of Lalit Shirsath (Lalit Sanjay Shirsath), also known as Jhakaas Lalit – Data Analyst & AI Developer at RGK Group and Marathi content creator (@jhakaas.lalit, 74K+ Instagram followers). Projects, experience, certifications, an AI assistant and contact.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Lalit Shirsath (Jhakaas Lalit) | Portfolio – Data Analyst & AI Developer', template: '%s | Lalit Shirsath' },
  description: DESCRIPTION,
  applicationName: 'Lalit Shirsath',
  authors: [{ name: 'Lalit Shirsath', url: SITE_URL }],
  keywords: [
    'Lalit Shirsath', 'Lalit Sanjay Shirsath', 'Jhakaas Lalit', 'jhakaas.lalit', 'Lalit Shirsath portfolio',
    'Lalit Shirsath Data Analyst', 'Lalit Shirsath RGK Group', 'Lalit Shirsath AI Developer', 'Lalit Shirsath Nashik', 'lalitshirsath008',
  ],
  alternates: { canonical: '/' },
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
  manifest: '/manifest.webmanifest',
  icons: { icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }, { url: '/icon.png' }], apple: '/icon.png' },
  appleWebApp: { capable: true, title: 'Lalit Shirsath', statusBarStyle: 'black-translucent' },
  openGraph: {
    type: 'profile', siteName: 'Lalit Shirsath', url: SITE_URL, locale: 'en_IN',
    title: 'Lalit Shirsath (Jhakaas Lalit) | Portfolio',
    description: 'Data Analyst & AI Developer, and Marathi content creator Jhakaas Lalit (@jhakaas.lalit). Ask my AI assistant anything about me.',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Lalit Shirsath – Portfolio' }],
    firstName: 'Lalit', lastName: 'Shirsath',
  },
  twitter: { card: 'summary_large_image', title: 'Lalit Shirsath (Jhakaas Lalit) | Portfolio', description: DESCRIPTION, images: ['/og-image.png'] },
};

export const viewport: Viewport = { themeColor: '#05070a', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: 'Lalit Shirsath',
      alternateName: ['Lalit Sanjay Shirsath', 'Jhakaas Lalit', 'Lalit S. Shirsath'],
      url: SITE_URL,
      image: `${SITE_URL}/images/lalit.png`,
      jobTitle: 'Data Analyst',
      worksFor: { '@type': 'Organization', name: 'RGK Group of Industries' },
      alumniOf: [
        { '@type': 'CollegeOrUniversity', name: 'Matoshri College of Engineering, Nashik' },
        { '@type': 'CollegeOrUniversity', name: 'MIT Polytechnic, Yeola' },
      ],
      address: { '@type': 'PostalAddress', addressRegion: 'Maharashtra', addressCountry: 'IN' },
      email: 'mailto:lalitshirsath008@gmail.com',
      knowsAbout: ['Data Analysis', 'SQL', 'Python', 'Power BI', 'Excel', 'Business Intelligence', 'Machine Learning', 'Computer Vision', 'SAP'],
      sameAs: [
        'https://www.linkedin.com/in/lalit-shirsath-2a6526310/',
        'https://github.com/lalitshirsath008',
        'https://www.instagram.com/jhakaas.lalit/',
        'https://www.instagram.com/_lalitz',
        'https://www.youtube.com/@Lalitz',
      ],
    },
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: 'Lalit Shirsath', publisher: { '@id': `${SITE_URL}/#person` } },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} ${vibes.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh overflow-x-clip">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
