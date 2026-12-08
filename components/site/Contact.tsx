'use client';

import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useState } from 'react';
import { FiArrowUp, FiCheck, FiCopy, FiGithub, FiInstagram, FiLinkedin, FiMail, FiPhone, FiSend, FiYoutube } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { CONTACT } from '@/lib/format';
import { Reveal, SectionHeading, scrollToId } from './Effects';
import { openJack } from './jack-bus';
import { NAV } from './Navbar';

type Status = 'idle' | 'sending' | 'sent' | 'error';

export function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<Status>('idle');
  const [copied, setCopied] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch(CONTACT.formspree, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setStatus('sent');
      setForm({ name: '', email: '', message: '' });
    } catch {
      setStatus('error');
    }
  };

  const channels = [
    { icon: FiMail, label: 'Email', value: CONTACT.email, href: `mailto:${CONTACT.email}` },
    { icon: FiPhone, label: 'Phone', value: CONTACT.phoneDisplay, href: `tel:${CONTACT.phone}` },
    { icon: FaWhatsapp, label: 'WhatsApp', value: 'Chat on WhatsApp', href: CONTACT.whatsapp },
    { icon: FiLinkedin, label: 'LinkedIn', value: 'lalit-shirsath', href: CONTACT.linkedin },
    { icon: FiGithub, label: 'GitHub', value: 'lalitshirsath008', href: CONTACT.github },
  ];

  const input =
    'peer w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 pb-2.5 pt-6 text-white outline-none transition focus:border-teal-300/60 focus:bg-white/[0.05]';
  const label =
    'pointer-events-none absolute left-4 top-2 text-[10px] font-medium uppercase tracking-widest text-white/40 transition peer-focus:text-teal-300';

  return (
    <section id="contact" className="relative overflow-hidden py-24 md:py-32">
      <div aria-hidden className="absolute left-1/2 top-1/2 h-[600px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-500/10 blur-[140px]" />
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading eyebrow="Say hello" title="Contact Me" caption="let's build together" />
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <div className="space-y-3">
              {channels.map((c) => (
                <a
                  key={c.label}
                  href={c.href}
                  target={c.href.startsWith('http') ? '_blank' : undefined}
                  rel="noopener noreferrer"
                  className="spotlight group flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 transition hover:border-teal-300/30"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-300/10 text-teal-300 transition group-hover:bg-teal-300 group-hover:text-black">
                    <c.icon size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-white/40">{c.label}</span>
                    <span className="block truncate text-sm font-medium text-white">{c.value}</span>
                  </span>
                  {c.label === 'Email' && (
                    <button
                      type="button"
                      aria-label="Copy email"
                      onClick={(e) => {
                        e.preventDefault();
                        navigator.clipboard.writeText(CONTACT.email);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1500);
                      }}
                      className="rounded-lg p-2 text-white/50 hover:bg-white/10 hover:text-white"
                    >
                      {copied ? <FiCheck className="text-teal-300" /> : <FiCopy />}
                    </button>
                  )}
                </a>
              ))}
              <button
                onClick={() => openJack('How can I contact Lalit, and what is he looking for?')}
                className="w-full rounded-2xl border border-dashed border-white/15 p-4 text-sm text-white/60 transition hover:border-violet-300/40 hover:text-white"
              >
                Not sure what to ask? Let Jack, my AI assistant, help.
              </button>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <form onSubmit={submit} className="glass relative overflow-hidden rounded-3xl p-6 md:p-8">
              <AnimatePresence mode="wait">
                {status === 'sent' ? (
                  <motion.div key="ok" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex min-h-[340px] flex-col items-center justify-center text-center">
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', delay: 0.1 }}
                      className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-teal-300 text-black"
                    >
                      <FiCheck size={30} />
                    </motion.span>
                    <h3 className="text-2xl font-semibold text-white">Message sent</h3>
                    <p className="mt-2 text-white/55">Thanks for reaching out. I&apos;ll get back to you soon.</p>
                    <button type="button" onClick={() => setStatus('idle')} className="mt-6 text-sm text-teal-300 hover:underline">
                      Send another
                    </button>
                  </motion.div>
                ) : (
                  <motion.div key="form" exit={{ opacity: 0 }} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="relative">
                        <input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} />
                        <label htmlFor="name" className={label}>Name</label>
                      </div>
                      <div className="relative">
                        <input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={input} />
                        <label htmlFor="email" className={label}>Email</label>
                      </div>
                    </div>
                    <div className="relative">
                      <textarea id="message" required rows={7} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={`${input} resize-none`} />
                      <label htmlFor="message" className={label}>Message</label>
                    </div>
                    {status === 'error' && <p className="text-sm text-rose-300">Something went wrong. Please try again or email me directly.</p>}
                    <button
                      disabled={status === 'sending'}
                      className="group flex w-full items-center justify-center gap-2 rounded-xl bg-teal-300 py-3.5 font-semibold text-black transition hover:shadow-[0_0_40px_rgba(45,212,191,0.4)] disabled:opacity-60"
                    >
                      {status === 'sending' ? 'Sending...' : 'Send Message'}
                      <FiSend className="transition group-hover:translate-x-1 group-hover:-translate-y-0.5" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const socials = [
    { icon: FiGithub, href: CONTACT.github, label: 'GitHub' },
    { icon: FiLinkedin, href: CONTACT.linkedin, label: 'LinkedIn' },
    { icon: FiInstagram, href: CONTACT.instagram, label: 'Instagram' },
    { icon: FiYoutube, href: CONTACT.youtube, label: 'YouTube' },
  ];
  return (
    <footer className="relative border-t border-white/[0.06] pb-10 pt-16">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <p className="text-2xl font-semibold text-white">
              Lalit <span className="text-gradient">Shirsath</span>
            </p>
            <p className="mt-2 max-w-xs text-sm text-white/45">Data Analyst & AI Developer turning raw data into decisions.</p>
            <a href={CONTACT.creatorInstagram} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm text-white/60 hover:text-white">
              <FiInstagram /> Jhakaas Lalit · @jhakaas.lalit
            </a>
          </div>
          <nav className="grid grid-cols-2 gap-2 text-sm">
            {NAV.map((n) => (
              <button key={n.id} onClick={() => scrollToId(n.id)} className="text-left text-white/55 hover:text-white">
                {n.label}
              </button>
            ))}
            <Link href="/corner" className="text-white/55 hover:text-white">My Corner</Link>
            <button onClick={() => scrollToId('contact')} className="text-left text-white/55 hover:text-white">Contact</button>
          </nav>
          <div className="flex items-start gap-2 md:justify-end">
            {socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-white/60 transition hover:border-teal-300/50 hover:text-teal-300">
                <s.icon size={18} />
              </a>
            ))}
          </div>
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-6 text-xs text-white/35">
          <p>© {new Date().getFullYear()} Lalit Shirsath. All rights reserved.</p>
          <p className="hidden md:block">Press Ctrl / ⌘ + K for the quick menu</p>
          <button onClick={() => scrollToId('home')} className="inline-flex items-center gap-1 hover:text-white">
            Back to top <FiArrowUp />
          </button>
        </div>
      </div>
      <p aria-hidden className="pointer-events-none mt-10 select-none text-center text-[18vw] font-bold leading-none tracking-tighter text-white/[0.025]">
        LALIT
      </p>
    </footer>
  );
}
