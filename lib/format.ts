export const formatPostDate = (ms: number) =>
  new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

export const postImageUrl = (id: string) => `/api/img/postImages/${encodeURIComponent(id)}/data`;

export const toExternalUrl = (url?: string) => {
  const u = (url ?? '').trim();
  if (!u) return '';
  return /^(https?:|mailto:|tel:)/i.test(u) ? u : `https://${u}`;
};

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://lalit-shirsath-portfolio-008.vercel.app';
export const RESUME_URL = '/Lalit_Shirsath_Resume_2026.pdf';

export const CONTACT = {
  email: 'lalitshirsath008@gmail.com',
  phone: '+919325109257',
  phoneDisplay: '+91 93251 09257',
  linkedin: 'https://www.linkedin.com/in/lalit-shirsath-2a6526310/',
  github: 'https://github.com/lalitshirsath008',
  instagram: 'https://www.instagram.com/_lalitz',
  creatorInstagram: 'https://www.instagram.com/jhakaas.lalit/',
  youtube: 'https://www.youtube.com/@Lalitz',
  whatsapp: 'https://wa.me/919325109257',
  formspree: 'https://formspree.io/f/mgvkejnr',
};

/** Brand colours like #150458 vanish on a dark page; lift very dark ones so icons stay visible. */
export const readableColor = (hex: string) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex ?? '');
  if (!m) return '#5eead4';
  const n = parseInt(m[1], 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255];
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (lum >= 0.35) return `#${m[1]}`;
  const mix = (c: number) => Math.round(c + (255 - c) * 0.55);
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
};
