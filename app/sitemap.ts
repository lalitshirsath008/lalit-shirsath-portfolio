import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/format';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/corner`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
  ];
}
