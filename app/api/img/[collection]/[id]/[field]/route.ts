import { firebaseConfigured } from '@/lib/server-content';

// Serves an image stored in Firestore as a data URL as a real, CDN-cacheable image file.
const ALLOWED: Record<string, string[]> = {
  projects: ['cover'],
  experiences: ['logo', 'image'],
  education: ['logo', 'image'],
  certifications: ['logo', 'image'],
  activities: ['image'],
  postImages: ['data'],
};

export async function GET(_req: Request, ctx: { params: Promise<{ collection: string; id: string; field: string }> }) {
  const { collection, id, field } = await ctx.params;
  if (!ALLOWED[collection]?.includes(field) || !/^[\w-]{1,128}$/.test(id) || !firebaseConfigured()) {
    return new Response('Not found', { status: 404 });
  }
  const url = `https://firestore.googleapis.com/v1/projects/${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}/databases/(default)/documents/${collection}/${id}?key=${process.env.NEXT_PUBLIC_FIREBASE_API_KEY}&mask.fieldPaths=${field}`;
  const res = await fetch(url, { cache: 'no-store' }).catch(() => null);
  if (!res?.ok) return new Response('Not found', { status: 404 });
  const json = (await res.json()) as { fields?: Record<string, { stringValue?: string }> };
  const dataUrl = json.fields?.[field]?.stringValue ?? '';
  const m = dataUrl.match(/^data:(image\/[\w+.-]+);base64,(.+)$/);
  if (!m) return new Response('Not found', { status: 404 });
  return new Response(Buffer.from(m[2], 'base64'), {
    headers: {
      'Content-Type': m[1],
      // Post photos never change under the same id; other images are versioned with ?v=
      'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
    },
  });
}
