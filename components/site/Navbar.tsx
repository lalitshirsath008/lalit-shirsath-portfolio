'use client';

import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { FiCommand, FiMenu, FiX } from 'react-icons/fi';
import { Typewriter, scrollToId } from './Effects';
import { openJack } from './jack-bus';
import JackLogo from '@/components/JackLogo';

export const NAV = [
  { id: 'home', label: 'Home' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'certifications', label: 'Certifications' },
];

export default function Navbar({ phrases, onPalette }: { phrases: string[]; onPalette: () => void }) {
  const [active, setActive] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    [...NAV.map((n) => n.id), 'contact', 'corner', 'activities'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    scrollToId(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6">
      <nav
        className={`mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-4 py-2.5 transition-all duration-500 ${
          scrolled ? 'glass shadow-[0_8px_40px_rgba(0,0,0,0.45)]' : 'border border-transparent'
        }`}
      >
        <a href="#home" onClick={(e) => (e.preventDefault(), go('home'))} className="min-w-0 text-base font-semibold text-white md:text-lg">
          <Typewriter phrases={phrases} />
        </a>

        <div className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1 lg:flex">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => go(n.id)}
              className={`relative rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                active === n.id ? 'text-black' : 'text-white/60 hover:text-white'
              }`}
            >
              {active === n.id && (
                <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-teal-300" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
              )}
              <span className="relative">{n.label}</span>
            </button>
          ))}
          <Link href="/corner" className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-teal-300/80 hover:text-teal-200">
            My Corner
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onPalette}
            aria-label="Open quick menu"
            className="hidden items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-white/60 hover:border-white/25 hover:text-white md:flex"
          >
            <FiCommand /> K
          </button>
          <button
            onClick={() => openJack()}
            className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pl-1 pr-3 text-xs font-medium text-white/80 hover:border-teal-300/40 hover:text-white sm:flex"
          >
            <JackLogo size={22} /> Ask Jack
          </button>
          <button
            onClick={() => go('contact')}
            className="hidden rounded-full bg-teal-300 px-4 py-1.5 text-sm font-semibold text-black transition hover:bg-teal-200 hover:shadow-[0_0_24px_rgba(45,212,191,0.5)] md:block"
          >
            Contact
          </button>
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-full p-2 text-white lg:hidden">
            <FiMenu size={22} />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-xl lg:hidden"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ y: -30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ type: 'spring', damping: 26, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="glass m-3 rounded-3xl p-5"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm text-white/50">Menu</span>
                <button onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-full p-2 text-white">
                  <FiX size={22} />
                </button>
              </div>
              {[...NAV, { id: 'contact', label: 'Contact' }].map((n, i) => (
                <motion.button
                  key={n.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i }}
                  onClick={() => go(n.id)}
                  className={`block w-full border-b border-white/5 py-3 text-left text-2xl font-semibold ${active === n.id ? 'text-teal-300' : 'text-white'}`}
                >
                  {n.label}
                </motion.button>
              ))}
              <Link href="/corner" className="block py-3 text-2xl font-semibold text-teal-300/80">
                My Corner
              </Link>
              <button
                onClick={() => (setOpen(false), openJack())}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3 font-semibold text-black"
              >
                <JackLogo size={24} /> Ask Jack, my AI assistant
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
