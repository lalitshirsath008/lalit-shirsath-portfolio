'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FiArrowRight, FiCopy, FiDownload, FiGithub, FiLinkedin, FiMessageCircle, FiSearch } from 'react-icons/fi';
import { CONTACT, RESUME_URL } from '@/lib/format';
import { scrollToId } from './Effects';
import { openJack } from './jack-bus';
import { NAV } from './Navbar';

type Item = { label: string; hint: string; icon: React.ReactNode; run: () => void };

/** Ctrl/Cmd+K quick menu: jump to sections, copy email, download resume, or ask Jack anything typed. */
export default function CommandPalette({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const [toast, setToast] = useState('');
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!open);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  useEffect(() => {
    if (open) {
      setQ('');
      setSel(0);
      setTimeout(() => input.current?.focus(), 50);
    }
  }, [open]);

  const items = useMemo<Item[]>(() => {
    const close = (fn: () => void) => () => (setOpen(false), fn());
    const all: Item[] = [
      ...NAV.map((n) => ({ label: n.label, hint: 'Section', icon: <FiArrowRight />, run: close(() => scrollToId(n.id)) })),
      { label: 'Contact', hint: 'Section', icon: <FiArrowRight />, run: close(() => scrollToId('contact')) },
      { label: 'My Corner', hint: 'Page', icon: <FiArrowRight />, run: close(() => router.push('/corner')) },
      { label: 'Download resume', hint: 'PDF', icon: <FiDownload />, run: close(() => window.open(RESUME_URL, '_blank')) },
      {
        label: 'Copy email address',
        hint: CONTACT.email,
        icon: <FiCopy />,
        run: () => {
          navigator.clipboard.writeText(CONTACT.email).then(() => setToast('Email copied'));
          setTimeout(() => (setToast(''), setOpen(false)), 900);
        },
      },
      { label: 'LinkedIn', hint: 'Link', icon: <FiLinkedin />, run: close(() => window.open(CONTACT.linkedin, '_blank')) },
      { label: 'GitHub', hint: 'Link', icon: <FiGithub />, run: close(() => window.open(CONTACT.github, '_blank')) },
    ];
    const f = q.trim().toLowerCase();
    const matches = f ? all.filter((i) => i.label.toLowerCase().includes(f)) : all;
    const ask: Item = {
      label: f ? `Ask Jack: "${q.trim()}"` : 'Ask Jack, the AI assistant',
      hint: 'AI',
      icon: <FiMessageCircle />,
      run: close(() => openJack(q.trim() || undefined)),
    };
    return f ? [...matches, ask] : [ask, ...matches];
  }, [q, router, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-start justify-center bg-black/60 px-4 pt-[14vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.96, y: -8 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.97, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-neutral-950/95 shadow-2xl"
            role="dialog"
            aria-label="Quick menu"
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4">
              <FiSearch className="text-white/40" />
              <input
                ref={input}
                value={q}
                onChange={(e) => (setQ(e.target.value), setSel(0))}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') (e.preventDefault(), setSel((s) => Math.min(items.length - 1, s + 1)));
                  if (e.key === 'ArrowUp') (e.preventDefault(), setSel((s) => Math.max(0, s - 1)));
                  if (e.key === 'Enter') items[sel]?.run();
                }}
                placeholder="Jump to a section or ask Jack anything..."
                className="h-14 flex-1 bg-transparent text-white outline-none placeholder:text-white/35"
              />
              <kbd className="rounded border border-white/15 px-1.5 text-[10px] text-white/40">ESC</kbd>
            </div>
            <ul className="max-h-80 overflow-y-auto p-2">
              {items.map((it, i) => (
                <li key={it.label}>
                  <button
                    onMouseEnter={() => setSel(i)}
                    onClick={it.run}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm ${
                      sel === i ? 'bg-teal-300/10 text-white' : 'text-white/70'
                    }`}
                  >
                    <span className={sel === i ? 'text-teal-300' : 'text-white/40'}>{it.icon}</span>
                    <span className="flex-1 truncate">{it.label}</span>
                    <span className="text-xs text-white/30">{it.hint}</span>
                  </button>
                </li>
              ))}
            </ul>
            {toast && <p className="border-t border-white/10 px-4 py-2 text-center text-xs text-teal-300">{toast}</p>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
