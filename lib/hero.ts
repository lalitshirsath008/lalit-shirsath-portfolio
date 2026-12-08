import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

import { DEFAULT_HERO, type HeroContent } from './hero-defaults';
export { DEFAULT_HERO, MAX_HERO_ROLES, type HeroContent } from './hero-defaults';

const heroRef = () => (db ? doc(db, 'site', 'hero') : null);

/** Saved hero merged over the defaults, so a missing or partial doc still renders fully. */
export async function fetchHero(): Promise<HeroContent> {
  const ref = heroRef();
  if (!ref) return DEFAULT_HERO;
  const snap = await getDoc(ref);
  return snap.exists() ? { ...DEFAULT_HERO, ...(snap.data() as Partial<HeroContent>) } : DEFAULT_HERO;
}

export async function saveHero(hero: HeroContent) {
  const ref = heroRef();
  if (!ref) throw new Error('Firebase is not configured yet.');
  await setDoc(ref, hero);
}
