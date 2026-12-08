'use client';

import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { FiArrowUpRight, FiAward, FiExternalLink, FiGithub, FiX } from 'react-icons/fi';
import type { ActivityDoc, CertificationDoc, EducationDoc, ExperienceDoc, LogoFit, ProjectDoc, SkillDoc } from '@/lib/types';
import type { IconType } from 'react-icons';
import { getIcon } from '@/lib/icons';
import { formatPostDate, postImageUrl, readableColor, toExternalUrl } from '@/lib/format';
import { Reveal, SectionHeading } from './Effects';

type WithId<T> = T & { id: string };

const Shell = ({ id, children, className = '' }: { id?: string; children: React.ReactNode; className?: string }) => (
  <section id={id} className={`relative py-24 md:py-32 ${className}`}>
    <div className="mx-auto max-w-7xl px-5 md:px-8">{children}</div>
  </section>
);

function LogoOrIcon({ logo, fit, icon: Icon, alt, size = 'h-12 w-12' }: { logo?: string; fit?: LogoFit; icon: IconType; alt: string; size?: string }) {
  if (logo)
    return (
      <span className={`${size} flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white ${fit === 'cover' ? '' : 'p-1.5'}`}>
        <img src={logo} alt={alt} loading="lazy" className={`h-full w-full ${fit === 'cover' ? 'object-cover' : 'object-contain'}`} />
      </span>
    );
  return (
    <span className={`${size} flex shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-teal-300`}>
      <Icon size={22} />
    </span>
  );
}

/* ---------------- Skills ---------------- */

export function Skills({ skills }: { skills: WithId<SkillDoc>[] }) {
  const half = Math.ceil(skills.length / 2);
  const rows = [skills.slice(0, half), skills.slice(half)];
  return (
    <Shell id="skills">
      <SectionHeading eyebrow="Toolbox" title="Skills" caption="that matter" />
      <div className="group/marquee marquee-mask -mx-5 space-y-4 overflow-hidden md:-mx-8">
        {rows.map((row, r) => (
          <div key={r} className={`pause-on-hover flex w-max gap-4 ${r ? 'animate-marquee-rev' : 'animate-marquee'}`} style={{ ['--marquee-duration' as string]: `${row.length * 4}s` }}>
            {[...row, ...row].map((s, i) => {
              const Icon = getIcon(s.iconName);
              return (
                <div key={`${s.id}-${i}`} className="glass flex items-center gap-3 rounded-2xl px-5 py-3.5" aria-hidden={i >= row.length}>
                  <Icon size={24} style={{ color: readableColor(s.color) }} />
                  <span className="whitespace-nowrap font-medium text-white/90">{s.name}</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {skills.map((s, i) => {
          const Icon = getIcon(s.iconName);
          return (
            <Reveal key={s.id} delay={(i % 5) * 0.05}>
              <div className="spotlight group h-full rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 transition hover:border-white/15">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: `${readableColor(s.color)}22`.replace(/^rgb\((.*)\)22$/, 'rgba($1, 0.13)') }}>
                    <Icon size={18} style={{ color: readableColor(s.color) }} />
                  </span>
                  <span className="truncate text-sm font-medium text-white/90">{s.name}</span>
                </div>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/5">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${s.level}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: 0.1 }}
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, ${readableColor(s.color)}, #2dd4bf)` }}
                  />
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Shell>
  );
}

/* ---------------- Activities ---------------- */

export function Activities({ activities }: { activities: WithId<ActivityDoc>[] }) {
  if (!activities.length) return null;
  return (
    <Shell id="activities">
      <SectionHeading eyebrow="Beyond work" title="Extra Activities" caption="beyond the desk" />
      <div className="grid gap-5 md:grid-cols-2">
        {activities.map((a, i) => {
          const Icon = getIcon(a.iconName);
          const href = toExternalUrl(a.link);
          const Card = (
            <div className="spotlight group relative flex h-full flex-col-reverse overflow-hidden rounded-3xl sm:flex-row border border-white/[0.07] bg-white/[0.02] transition duration-500 hover:-translate-y-1 hover:border-white/15">
              <div className="flex flex-1 flex-col p-6">
                <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-teal-300/10 text-teal-300">
                  <Icon size={20} />
                </span>
                <h3 className="text-lg font-semibold text-white">{a.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/55">{a.description}</p>
                {href && (
                  <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-teal-300">
                    View <FiArrowUpRight className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                )}
              </div>
              {a.image && (
                <div className="relative h-48 shrink-0 overflow-hidden sm:h-auto sm:w-2/5">
                  <img src={a.image} alt={a.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#05070a] via-transparent sm:bg-gradient-to-r" />
                </div>
              )}
            </div>
          );
          return (
            <Reveal key={a.id} delay={(i % 2) * 0.08}>
              {href ? (
                <a href={href} target="_blank" rel="noopener noreferrer" className="block h-full">
                  {Card}
                </a>
              ) : (
                Card
              )}
            </Reveal>
          );
        })}
      </div>
    </Shell>
  );
}

/* ---------------- Projects (sticky stacking cards) ---------------- */

function ProjectCard({ p, i, total }: { p: WithId<ProjectDoc>; i: number; total: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1 - (total - i) * 0.03]);
  const Icon = getIcon(p.iconName);
  const live = toExternalUrl(p.liveUrl);
  const repo = toExternalUrl(p.repoUrl);
  return (
    <div ref={ref} className="sticky top-24 h-auto pb-8 md:top-28">
      <motion.article
        style={{ scale, top: i * 14 }}
        className="relative grid origin-top overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-neutral-900 to-neutral-950 shadow-[0_-20px_60px_rgba(0,0,0,0.5)] md:grid-cols-2"
      >
        <div className="flex flex-col p-6 md:p-10">
          <div className="mb-5 flex items-center gap-3">
            <span className="font-mono text-sm text-teal-300">{String(i + 1).padStart(2, '0')}</span>
            <span className="h-px w-10 bg-white/15" />
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-teal-300">
              <Icon size={16} />
            </span>
          </div>
          <h3 className="text-2xl font-semibold leading-tight text-white md:text-3xl">{p.title}</h3>
          <p className="mt-3 line-clamp-5 text-sm leading-relaxed text-white/60 md:text-[15px]">{p.description}</p>
          {p.details?.length > 0 && (
            <ul className="mt-4 space-y-1.5">
              {p.details.map((d) => (
                <li key={d} className="flex gap-2 text-sm text-white/70">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-teal-300" />
                  {d}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            {p.techIcons?.map((t) => {
              const T = getIcon(t.iconName);
              return (
                <span key={t.name} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-white/75">
                  <T size={12} /> {t.name}
                </span>
              );
            })}
          </div>
          {(live || repo) && (
            <div className="mt-6 flex gap-3">
              {live && (
                <a href={live} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-teal-200">
                  View project <FiExternalLink size={14} />
                </a>
              )}
              {repo && (
                <a href={repo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-sm text-white hover:border-white/40">
                  <FiGithub size={14} /> Code
                </a>
              )}
            </div>
          )}
        </div>
        <div className="relative min-h-[220px] overflow-hidden border-t border-white/5 md:border-l md:border-t-0">
          {p.cover ? (
            <img src={p.cover} alt={p.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_30%,rgba(45,212,191,0.25),transparent_60%),radial-gradient(circle_at_70%_70%,rgba(167,139,250,0.25),transparent_60%)]">
              <Icon size={84} className="text-white/20" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent md:bg-gradient-to-r md:from-neutral-950/40" />
        </div>
      </motion.article>
    </div>
  );
}

export function Projects({ projects }: { projects: WithId<ProjectDoc>[] }) {
  return (
    <Shell id="projects">
      <SectionHeading eyebrow="Selected work" title="Projects" caption="built with purpose" />
      <div className="relative">
        {projects.map((p, i) => (
          <ProjectCard key={p.id} p={p} i={i} total={projects.length} />
        ))}
      </div>
    </Shell>
  );
}

/* ---------------- Experience (timeline that draws itself) ---------------- */

export function Experience({ experiences }: { experiences: WithId<ExperienceDoc>[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] });
  const height = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  return (
    <Shell id="experience">
      <SectionHeading eyebrow="Career" title="Experience" caption="the journey so far" />
      <div ref={ref} className="relative pl-8 md:pl-12">
        <div className="absolute left-[11px] top-0 h-full w-px bg-white/10 md:left-[19px]" />
        <motion.div style={{ height }} className="absolute left-[11px] top-0 w-px bg-gradient-to-b from-teal-300 via-violet-400 to-fuchsia-400 md:left-[19px]" />
        <div className="space-y-10">
          {experiences.map((e, i) => {
            const Role = getIcon(e.iconName);
            return (
              <Reveal key={e.id} delay={0.05}>
                <div className="relative">
                  <span className="absolute -left-8 top-7 flex h-6 w-6 items-center justify-center rounded-full border border-teal-300/50 bg-[#05070a] md:-left-12 md:h-10 md:w-10">
                    <span className={`h-2 w-2 rounded-full ${i === 0 ? 'animate-pulse bg-teal-300 shadow-[0_0_12px_#2dd4bf]' : 'bg-white/40'}`} />
                  </span>
                  <article className="spotlight grid overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.02] lg:grid-cols-[1fr_280px]">
                    <div className="p-6 md:p-8">
                      <div className="flex flex-wrap items-start gap-4">
                        <LogoOrIcon logo={e.logo} fit={e.logoFit} icon={Role} alt={e.company} />
                        <div className="min-w-0 flex-1 basis-48">
                          <h3 className="text-xl font-semibold text-white">{e.title}</h3>
                          <p className="text-sm text-white/55">{e.company}</p>
                        </div>
                        <span className="rounded-full border border-teal-300/25 bg-teal-300/5 px-3 py-1 text-xs font-medium text-teal-200">{e.period}</span>
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-white/65">{e.description}</p>
                      {e.achievements?.length > 0 && (
                        <ul className="mt-4 space-y-2">
                          {e.achievements.map((a) => (
                            <li key={a} className="flex gap-2.5 text-sm text-white/75">
                              <FiArrowUpRight className="mt-0.5 shrink-0 text-teal-300" />
                              {a}
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-5 flex flex-wrap gap-2">
                        {e.skills?.map((s) => {
                          const S = getIcon(s.iconName);
                          return (
                            <span key={s.name} className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs text-white/70">
                              <S size={12} /> {s.name}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                    {e.image && (
                      <div className="relative hidden lg:block">
                        <img src={e.image} alt={e.company} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0c10] to-transparent" />
                      </div>
                    )}
                  </article>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </Shell>
  );
}

/* ---------------- Education ---------------- */

export function Education({ education }: { education: WithId<EducationDoc>[] }) {
  return (
    <Shell id="education">
      <SectionHeading eyebrow="Foundation" title="Education" caption="where it all began" />
      <div className="grid gap-5 lg:grid-cols-2">
        {education.map((e, i) => {
          const Icon = getIcon(e.iconName);
          return (
            <Reveal key={e.id} delay={i * 0.08}>
              <article className="spotlight group relative h-full overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.02] p-6 md:p-8">
                {e.image && (
                  <>
                    <img src={e.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-15 transition duration-700 group-hover:scale-105 group-hover:opacity-25" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#05070a] via-[#05070a]/80" />
                  </>
                )}
                <div className="relative">
                  <div className="flex items-start justify-between gap-3">
                    <LogoOrIcon logo={e.logo} fit={e.logoFit} icon={Icon} alt={e.institution} size="h-14 w-14" />
                    <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/60">{e.year}</span>
                  </div>
                  <h3 className="mt-5 text-xl font-semibold text-white">{e.degree}</h3>
                  <p className="mt-1 text-sm text-white/50">{e.institution}</p>
                  <p className="mt-4 inline-block rounded-lg bg-teal-300/10 px-3 py-1.5 text-sm font-semibold text-teal-200">{e.description}</p>
                  {e.achievements?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {e.achievements.map((a) => (
                        <span key={a} className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs text-white/70">
                          <FiAward size={12} className="text-amber-300" /> {a}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Shell>
  );
}

/* ---------------- Certifications (with lightbox) ---------------- */

export function Certifications({ certifications }: { certifications: WithId<CertificationDoc>[] }) {
  const [open, setOpen] = useState<WithId<CertificationDoc> | null>(null);
  return (
    <Shell id="certifications">
      <SectionHeading eyebrow="Credentials" title="Certifications" caption="proof of learning" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {certifications.map((c, i) => {
          const Icon = getIcon(c.iconName);
          return (
            <Reveal key={c.id} delay={(i % 3) * 0.06}>
              <button
                onClick={() => c.image && setOpen(c)}
                className={`spotlight group block w-full overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.02] text-left transition hover:-translate-y-1 hover:border-amber-200/20 ${c.image ? 'cursor-zoom-in' : 'cursor-default'}`}
              >
                <div className="relative aspect-[1.414] overflow-hidden bg-gradient-to-br from-amber-100/[0.06] to-transparent">
                  {c.image ? (
                    <img src={c.image} alt={c.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Icon size={56} className="text-amber-200/30" />
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_40%,rgba(255,255,255,0.12)_50%,transparent_60%)] bg-[length:250%_100%] bg-[position:150%_0] transition-[background-position] duration-1000 group-hover:bg-[position:-50%_0]" />
                </div>
                <div className="flex items-center gap-3 p-4">
                  <LogoOrIcon logo={c.logo} fit={c.logoFit} icon={Icon} alt={c.issuer} size="h-10 w-10" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{c.title}</p>
                    <p className="text-xs uppercase tracking-wider text-amber-200/70">{c.issuer}</p>
                  </div>
                </div>
              </button>
            </Reveal>
          );
        })}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 p-4 backdrop-blur"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <motion.img
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              src={open.image}
              alt={open.title}
              className="max-h-[85vh] max-w-full rounded-xl shadow-2xl"
            />
            <button aria-label="Close" className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white">
              <FiX size={22} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </Shell>
  );
}

/* ---------------- My Corner preview ---------------- */

export type PostLite = { id: string; title: string; body: string; imageIds: string[]; createdAt: number };

export function CornerPreview({ posts }: { posts: PostLite[] }) {
  if (!posts.length) return null;
  return (
    <Shell id="corner">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading eyebrow="Personal" title="My Corner" caption="life beyond data" />
        <Link href="/corner" className="mb-12 inline-flex items-center gap-1 text-sm font-medium text-teal-300 hover:text-teal-200 md:mb-16">
          View all posts <FiArrowUpRight />
        </Link>
      </div>
      <div className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:-mx-8 md:px-8">
        {posts.slice(0, 8).map((p, i) => (
          <Reveal key={p.id} delay={i * 0.06} className="w-[78%] shrink-0 snap-start sm:w-[45%] lg:w-[31%]">
            <Link href={`/corner#${p.id}`} className="group block overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.02]">
              <div className="relative aspect-[4/5] overflow-hidden bg-white/5">
                {p.imageIds[0] && (
                  <img src={postImageUrl(p.imageIds[0])} alt={p.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-[11px] uppercase tracking-widest text-teal-200/80">{formatPostDate(p.createdAt)}</p>
                  <h3 className="mt-1 text-lg font-semibold text-white">{p.title}</h3>
                  {p.imageIds.length > 1 && <p className="mt-1 text-xs text-white/50">{p.imageIds.length} photos</p>}
                </div>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </Shell>
  );
}
