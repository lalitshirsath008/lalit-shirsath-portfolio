'use client';

import { motion, useScroll, useTransform } from 'motion/react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { FiArrowRight, FiDownload, FiSend } from 'react-icons/fi';
import type { HeroContent } from '@/lib/hero-defaults';
import { RESUME_URL } from '@/lib/format';
import { CountUp, Magnetic, scrollToId } from './Effects';
import { openJack } from './jack-bus';
import JackLogo from '@/components/JackLogo';

const SUGGESTIONS = [
  'What does Lalit do at RGK Group?',
  'Which projects has he built with AI?',
  'Is Lalit a good fit for a Power BI role?',
  'ललितबद्दल मराठीत सांग',
  'How can I contact Lalit?',
];

const letter = {
  hidden: { y: '110%', opacity: 0 },
  show: (i: number) => ({ y: '0%', opacity: 1, transition: { delay: 0.25 + i * 0.04, duration: 0.8, ease: [0.22, 1, 0.36, 1] as const } }),
};

function SplitWord({ text, className, offset = 0 }: { text: string; className?: string; offset?: number }) {
  return (
    <span className={`inline-flex overflow-hidden pb-2 ${className ?? ''}`} aria-label={text}>
      {[...text].map((ch, i) => (
        <motion.span key={i} custom={i + offset} variants={letter} initial="hidden" animate="show" className="inline-block" aria-hidden>
          {ch === ' ' ? ' ' : ch}
        </motion.span>
      ))}
    </span>
  );
}

export default function Hero({
  hero,
  stats,
}: {
  hero: HeroContent;
  stats: { companies: number; certifications: number; skills: number; projects: number };
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const photoY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const [q, setQ] = useState('');
  const [hint, setHint] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setHint((h) => (h + 1) % SUGGESTIONS.length), 3200);
    return () => clearInterval(t);
  }, []);

  const roles = hero.roles.filter(Boolean).slice(0, 5);
  const chipPos = ['left-[-6%] top-[18%]', 'right-[-4%] top-[10%]', 'right-[-8%] top-[52%]', 'left-[-10%] top-[60%]', 'left-[30%] bottom-[4%]'];

  return (
    <section id="home" ref={ref} className="relative flex min-h-dvh items-center overflow-hidden pb-16 pt-28 md:pt-24 xl:pb-40">
      {/* Background: aurora, grid, noise */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
        <div className="absolute -left-40 top-10 h-[520px] w-[520px] animate-aurora rounded-full bg-teal-500/20 blur-[120px]" />
        <div className="absolute -right-32 top-40 h-[480px] w-[480px] animate-aurora rounded-full bg-violet-600/20 blur-[120px] [animation-delay:-6s]" />
        <div className="absolute bottom-0 left-1/3 h-[360px] w-[360px] animate-aurora rounded-full bg-fuchsia-500/10 blur-[120px] [animation-delay:-12s]" />
        <div className="noise absolute inset-0 opacity-[0.06] mix-blend-overlay" />
      </div>

      <motion.div style={{ opacity: fade }} className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-5 md:px-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="min-w-0 text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-3 py-1 text-xs text-emerald-200"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            {hero.eyebrow || 'Data Analyst'} · Open to opportunities
          </motion.div>

          <h1 className="text-[clamp(3.2rem,9vw,7.5rem)] font-bold leading-[0.95] tracking-tight">
            <SplitWord text={hero.firstName} className="text-white" />
            <br />
            <SplitWord text={`${hero.lastName}.`} className="text-gradient" offset={hero.firstName.length} />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.7 }}
            className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-white/65 md:text-lg lg:mx-0"
          >
            {hero.summary}
          </motion.p>

          {/* Ask Jack inline */}
          <motion.form
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.7 }}
            onSubmit={(e) => {
              e.preventDefault();
              openJack(q.trim() || SUGGESTIONS[hint]);
              setQ('');
            }}
            className="group relative mx-auto mt-8 max-w-xl lg:mx-0"
          >
            <div className="absolute -inset-px rounded-2xl bg-gradient-to-r from-teal-400/50 via-violet-400/50 to-fuchsia-400/50 opacity-60 blur-[2px] transition group-focus-within:opacity-100" />
            <div className="relative flex items-center gap-2 rounded-2xl bg-neutral-950/90 p-1.5 pl-2">
              <JackLogo size={30} />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={SUGGESTIONS[hint]}
                aria-label="Ask Jack, Lalit's AI assistant, a question"
                className="min-w-0 flex-1 bg-transparent py-2 text-sm text-white outline-none placeholder:text-white/40 md:text-base"
              />
              <button type="submit" className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-black transition hover:bg-teal-200">
                Ask AI <FiSend size={14} />
              </button>
            </div>
          </motion.form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.15 }}
            className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start"
          >
            <Magnetic>
              <button
                onClick={() => scrollToId('contact')}
                className="group flex items-center gap-3 rounded-full bg-teal-300 py-2 pl-5 pr-2 font-semibold text-black transition hover:shadow-[0_0_40px_rgba(45,212,191,0.45)]"
              >
                Get in Touch
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-teal-300 transition group-hover:rotate-[-45deg]">
                  <FiArrowRight />
                </span>
              </button>
            </Magnetic>
            <Magnetic>
              <a
                href={RESUME_URL}
                download
                className="flex items-center gap-2 rounded-full border border-white/15 px-5 py-3 font-medium text-white transition hover:border-white/40 hover:bg-white/5"
              >
                <FiDownload /> Download Resume
              </a>
            </Magnetic>
          </motion.div>
        </div>

        {/* Photo */}
        <motion.div style={{ y: photoY }} className="relative mx-auto w-full max-w-[min(420px,80vw)]">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="relative aspect-square"
          >
            <div className="absolute inset-[8%] rounded-full bg-[conic-gradient(from_180deg,#2dd4bf,#a78bfa,#f0abfc,#2dd4bf)] opacity-40 blur-3xl" />
            <div className="absolute inset-[6%] animate-[spin_30s_linear_infinite] rounded-full border border-dashed border-white/10" />
            <div className="absolute inset-[16%] animate-[spin_45s_linear_infinite_reverse] rounded-full border border-teal-300/15" />
            <Image
              src="/images/lalit.png"
              alt="Lalit Shirsath"
              fill
              priority
              sizes="(max-width: 1024px) 80vw, 420px"
              className="object-contain grayscale-[60%] drop-shadow-[0_30px_60px_rgba(0,0,0,0.6)] transition duration-700 hover:grayscale-0"
            />
            {roles.map((r, i) => (
              <motion.span
                key={r}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.2 + i * 0.15, type: 'spring' }}
                className={`glass absolute ${chipPos[i]} animate-float whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium text-white/90 shadow-lg md:text-xs`}
                style={{ animationDelay: `${i * -1.2}s` }}
              >
                <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-teal-300" />
                {r}
              </motion.span>
            ))}
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Stats */}
      <StatsRow stats={stats} />
    </section>
  );
}

function StatsRow({ stats }: { stats: { companies: number; certifications: number; skills: number; projects: number } }) {
  const items = [
    { n: 1, s: '+', label: 'Years experience', sub: 'Data analytics & AI' },
    { n: stats.companies, s: '', label: 'Companies', sub: 'Hands-on industry work' },
    { n: stats.projects, s: '+', label: 'Projects shipped', sub: 'AI, BI & automation' },
    { n: stats.certifications, s: '', label: 'Certifications', sub: 'Industry-recognised' },
    { n: stats.skills, s: '+', label: 'Core skills', sub: 'Tools & technologies' },
  ];
  return (
    <div className="absolute inset-x-0 bottom-6 hidden px-8 xl:block">
      <div className="glass mx-auto grid max-w-5xl grid-cols-5 divide-x divide-white/10 rounded-2xl py-4">
        {items.map((it) => (
          <div key={it.label} className="px-5 text-center">
            <p className="text-3xl font-bold text-white">
              <CountUp to={it.n} suffix={it.s} />
            </p>
            <p className="text-xs font-medium text-white/70">{it.label}</p>
            <p className="text-[10px] text-white/35">{it.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MobileStats({ stats }: { stats: { companies: number; certifications: number; skills: number; projects: number } }) {
  const items = [
    { n: 1, s: '+', label: 'Years experience' },
    { n: stats.companies, s: '', label: 'Companies' },
    { n: stats.projects, s: '+', label: 'Projects' },
    { n: stats.certifications, s: '', label: 'Certifications' },
  ];
  return (
    <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-5 pb-8 md:grid-cols-4 md:px-8 xl:hidden">
      {items.map((it) => (
        <div key={it.label} className="glass rounded-2xl p-4 text-center">
          <p className="text-3xl font-bold text-white">
            <CountUp to={it.n} suffix={it.s} />
          </p>
          <p className="text-xs text-white/55">{it.label}</p>
        </div>
      ))}
    </div>
  );
}
