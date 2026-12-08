import 'server-only';
import type { ActivityDoc, CertificationDoc, EducationDoc, ExperienceDoc, ProjectDoc, SkillDoc } from './types';

import { DEFAULT_HERO, type HeroContent } from './hero-defaults';
import { seedActivities, seedCertifications, seedEducation, seedExperiences, seedProjects, seedSkills } from './seedData';

// Server-side reads of the public Firestore content through the REST API (no Firebase SDK in the
// page bundle). Pages are rendered on the server and refreshed every REVALIDATE seconds, so admin
// edits go live within a minute while visitors get fast, SEO-friendly HTML.
export const REVALIDATE = 60;

type FsValue = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  timestampValue?: string;
  arrayValue?: { values?: FsValue[] };
  mapValue?: { fields?: Record<string, FsValue> };
};

const fromFs = (v: FsValue): unknown => {
  if (v.stringValue !== undefined) return v.stringValue;
  if (v.integerValue !== undefined) return Number(v.integerValue);
  if (v.doubleValue !== undefined) return v.doubleValue;
  if (v.booleanValue !== undefined) return v.booleanValue;
  if (v.timestampValue !== undefined) return v.timestampValue;
  if (v.arrayValue) return (v.arrayValue.values ?? []).map(fromFs);
  if (v.mapValue) return Object.fromEntries(Object.entries(v.mapValue.fields ?? {}).map(([k, x]) => [k, fromFs(x)]));
  return null;
};

const project = () => process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const key = () => process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
export const firebaseConfigured = () => Boolean(project() && key());

const base = () => `https://firestore.googleapis.com/v1/projects/${project()}/databases/(default)/documents`;

type FsDoc = { name: string; fields?: Record<string, FsValue> };
const toDoc = <T,>(d: FsDoc) => ({ id: d.name.split('/').pop()!, ...(fromFs({ mapValue: { fields: d.fields ?? {} } }) as T) });

async function fetchCollection<T>(name: string, revalidate = REVALIDATE): Promise<(T & { id: string })[] | null> {
  if (!firebaseConfigured()) return null;
  try {
    const res = await fetch(`${base()}/${name}?pageSize=300&key=${key()}`, { next: { revalidate, tags: ['content'] } });
    if (!res.ok) return null;
    const json = (await res.json()) as { documents?: FsDoc[] };
    return (json.documents ?? []).map((d) => toDoc<T>(d));
  } catch {
    return null;
  }
}

export async function fetchDocField(path: string, field: string): Promise<string | null> {
  if (!firebaseConfigured()) return null;
  try {
    const res = await fetch(`${base()}/${path}?key=${key()}`, { next: { revalidate: 86400 } });
    if (!res.ok) return null;
    const json = (await res.json()) as FsDoc;
    const v = json.fields?.[field];
    return v ? (fromFs(v) as string) : null;
  } catch {
    return null;
  }
}

const byOrder = (a: { order?: number }, b: { order?: number }) => (a.order ?? 0) - (b.order ?? 0);

export interface PostDoc {
  title: string;
  body: string;
  imageIds: string[];
  createdAt: number;
  order?: number;
}
export type Post = PostDoc & { id: string };
export const comparePosts = (a: PostDoc, b: PostDoc) =>
  typeof a.order === 'number' && typeof b.order === 'number' ? a.order - b.order : b.createdAt - a.createdAt;

export interface SiteContent {
  hero: HeroContent;
  skills: (SkillDoc & { id: string })[];
  projects: (ProjectDoc & { id: string })[];
  experiences: (ExperienceDoc & { id: string })[];
  education: (EducationDoc & { id: string })[];
  certifications: (CertificationDoc & { id: string })[];
  activities: (ActivityDoc & { id: string })[];
  posts: Post[];
}

async function fetchHeroDoc(): Promise<HeroContent> {
  if (!firebaseConfigured()) return DEFAULT_HERO;
  try {
    const res = await fetch(`${base()}/site/hero?key=${key()}`, { next: { revalidate: REVALIDATE, tags: ['content'] } });
    if (!res.ok) return DEFAULT_HERO;
    const json = (await res.json()) as FsDoc;
    return { ...DEFAULT_HERO, ...(fromFs({ mapValue: { fields: json.fields ?? {} } }) as Partial<HeroContent>) };
  } catch {
    return DEFAULT_HERO;
  }
}

const orSeed = <T extends { order?: number }>(live: T[] | null, seed: T[]) => (live && live.length ? live : seed).sort(byOrder);

// Images are stored in Firestore as data URLs. Swapping them for /api/img URLs keeps the HTML small and
// lets the CDN cache each image; the hash changes whenever the image does, so edits show up at once.
const IMAGE_FIELDS = ['cover', 'logo', 'image'] as const;
const hash = (s: string) => {
  let h = 5381;
  for (let i = 0; i < s.length; i += Math.max(1, Math.floor(s.length / 2000))) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36) + s.length.toString(36);
};
export const imageUrl = (collection: string, id: string, field: string, data: string) =>
  `/api/img/${collection}/${encodeURIComponent(id)}/${field}?v=${hash(data)}`;

function withImageUrls<T extends { id: string }>(collection: string, items: T[]): T[] {
  return items.map((item) => {
    const out = { ...item } as Record<string, unknown>;
    for (const f of IMAGE_FIELDS) {
      const v = out[f];
      if (typeof v === 'string' && v.startsWith('data:')) out[f] = imageUrl(collection, item.id, f, v);
    }
    return out as T;
  });
}

export async function getSiteContent(): Promise<SiteContent> {
  const [hero, skills, projects, experiences, education, certifications, activities, posts] = await Promise.all([
    fetchHeroDoc(),
    fetchCollection<SkillDoc>('skills'),
    fetchCollection<ProjectDoc>('projects'),
    fetchCollection<ExperienceDoc>('experiences'),
    fetchCollection<EducationDoc>('education'),
    fetchCollection<CertificationDoc>('certifications'),
    fetchCollection<ActivityDoc>('activities'),
    fetchCollection<PostDoc>('posts'),
  ]);
  return {
    hero,
    skills: orSeed(skills, seedSkills),
    projects: withImageUrls('projects', orSeed(projects, seedProjects)),
    experiences: withImageUrls('experiences', orSeed(experiences, seedExperiences)),
    education: withImageUrls('education', orSeed(education, seedEducation)),
    certifications: withImageUrls('certifications', orSeed(certifications, seedCertifications)),
    // An empty activities list is a deliberate choice in the admin, so only fall back when Firebase is off
    activities: withImageUrls('activities', (activities ?? (firebaseConfigured() ? [] : seedActivities)).sort(byOrder)),
    posts: (posts ?? []).map((p) => ({ ...p, imageIds: p.imageIds ?? [] })).sort(comparePosts),
  };
}

export async function getPosts(): Promise<Post[]> {
  return ((await fetchCollection<PostDoc>('posts')) ?? []).map((p) => ({ ...p, imageIds: p.imageIds ?? [] })).sort(comparePosts);
}
