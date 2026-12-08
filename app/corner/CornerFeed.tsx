'use client';

import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { FiArrowLeft, FiChevronLeft, FiChevronRight, FiImage, FiShare2, FiX } from 'react-icons/fi';
import { formatPostDate, postImageUrl } from '@/lib/format';
import JackChat from '@/components/site/JackChat';
import { Reveal } from '@/components/site/Effects';

type Post = { id: string; title: string; body: string; imageIds: string[]; createdAt: number };

function PostViewer({ post, onClose }: { post: Post; onClose: () => void }) {
  const [i, setI] = useState(0);
  const n = post.imageIds.length;
  const go = (d: number) => setI((x) => (x + d + n) % n);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && n > 1) go(1);
      if (e.key === 'ArrowLeft' && n > 1) go(-1);
    };
    document.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    history.replaceState(null, '', `#${post.id}`);
    return () => {
      document.removeEventListener('keydown', k);
      document.body.style.overflow = '';
      history.replaceState(null, '', location.pathname);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post.id]);

  const share = async () => {
    const url = `${location.origin}/corner#${post.id}`;
    if (navigator.share) await navigator.share({ title: post.title, url }).catch(() => {});
    else await navigator.clipboard.writeText(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-0 backdrop-blur md:p-6"
    >
      <motion.div
        initial={{ y: 30, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 20, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
        className="relative grid h-full w-full max-w-6xl overflow-y-auto bg-neutral-950 md:h-auto md:max-h-[90vh] md:grid-cols-[1.4fr_1fr] md:overflow-hidden md:rounded-3xl md:border md:border-white/10"
      >
        <div className="relative flex min-h-[50vh] items-center justify-center bg-black">
          {n > 0 ? (
            <AnimatePresence mode="wait">
              <motion.img
                key={post.imageIds[i]}
                src={postImageUrl(post.imageIds[i])}
                alt={`${post.title} – photo ${i + 1}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                drag={n > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={(_, info) => Math.abs(info.offset.x) > 60 && go(info.offset.x < 0 ? 1 : -1)}
                className="max-h-[60vh] w-full object-contain md:max-h-[90vh]"
              />
            </AnimatePresence>
          ) : (
            <FiImage size={48} className="text-white/20" />
          )}
          {n > 1 && (
            <>
              <button onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-3 rounded-full bg-black/50 p-2 text-white hover:bg-black/80">
                <FiChevronLeft size={22} />
              </button>
              <button onClick={() => go(1)} aria-label="Next photo" className="absolute right-3 rounded-full bg-black/50 p-2 text-white hover:bg-black/80">
                <FiChevronRight size={22} />
              </button>
              <div className="absolute bottom-3 flex gap-1.5">
                {post.imageIds.map((id, k) => (
                  <button key={id} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`} className={`h-1.5 rounded-full transition-all ${k === i ? 'w-6 bg-white' : 'w-1.5 bg-white/40'}`} />
                ))}
              </div>
            </>
          )}
        </div>
        <div className="flex flex-col p-6 md:overflow-y-auto md:p-8">
          <p className="text-xs uppercase tracking-widest text-teal-300/80">{formatPostDate(post.createdAt)}</p>
          <h2 className="mt-2 text-2xl font-bold text-white md:text-3xl">{post.title}</h2>
          {post.body && <p className="mt-4 whitespace-pre-line leading-relaxed text-white/70">{post.body}</p>}
          <button onClick={share} className="mt-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-white/80 hover:border-white/40">
            <FiShare2 /> Share
          </button>
        </div>
        <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-10 rounded-full bg-black/60 p-2 text-white hover:bg-black">
          <FiX size={20} />
        </button>
      </motion.div>
    </motion.div>
  );
}

export default function CornerFeed({ posts }: { posts: Post[] }) {
  const [open, setOpen] = useState<Post | null>(null);

  useEffect(() => {
    const id = location.hash.slice(1);
    if (id) setOpen(posts.find((p) => p.id === id) ?? null);
  }, [posts]);

  return (
    <div className="min-h-dvh">
      <div aria-hidden className="pointer-events-none fixed inset-0">
        <div className="absolute -left-40 top-0 h-[480px] w-[480px] animate-aurora rounded-full bg-teal-500/15 blur-[120px]" />
        <div className="absolute -right-40 top-60 h-[420px] w-[420px] animate-aurora rounded-full bg-violet-600/15 blur-[120px] [animation-delay:-8s]" />
      </div>
      <div className="relative mx-auto max-w-7xl px-5 pb-24 pt-8 md:px-8">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white">
          <FiArrowLeft /> Lalit Shirsath Portfolio
        </Link>
        <header className="mb-12 mt-10">
          <h1 className="text-5xl font-bold tracking-tight text-white md:text-7xl">My Corner</h1>
          <p className="mt-1 font-script text-3xl text-teal-300/80 md:text-4xl">life beyond data</p>
          <p className="mt-4 max-w-xl text-white/55">Photos, moments and writing from my life outside work.</p>
        </header>

        {posts.length === 0 ? (
          <p className="text-white/50">No posts yet. Check back soon.</p>
        ) : (
          <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
            {posts.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 0.06} className="mb-5 break-inside-avoid">
                <button onClick={() => setOpen(p)} className="group block w-full overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.02] text-left transition hover:border-white/20">
                  {p.imageIds[0] && (
                    <div className="relative overflow-hidden">
                      <img src={postImageUrl(p.imageIds[0])} alt={p.title} loading={i < 6 ? "eager" : "lazy"} className="min-h-40 w-full bg-white/5 transition duration-700 group-hover:scale-[1.03]" />
                      {p.imageIds.length > 1 && (
                        <span className="absolute right-3 top-3 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white backdrop-blur">+{p.imageIds.length - 1}</span>
                      )}
                    </div>
                  )}
                  <div className="p-5">
                    <p className="text-[11px] uppercase tracking-widest text-teal-300/70">{formatPostDate(p.createdAt)}</p>
                    <h2 className="mt-1 text-lg font-semibold text-white">{p.title}</h2>
                    {p.body && <p className="mt-2 line-clamp-3 text-sm text-white/55">{p.body}</p>}
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        )}
      </div>
      <AnimatePresence>{open && <PostViewer post={open} onClose={() => setOpen(null)} />}</AnimatePresence>
      <JackChat />
    </div>
  );
}
