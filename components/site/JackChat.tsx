'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { FiArrowUp, FiCheck, FiCopy, FiMic, FiMicOff, FiRefreshCw, FiSquare, FiVolume2, FiVolumeX, FiX } from 'react-icons/fi';
import JackLogo from '@/components/JackLogo';

type Msg = { role: 'user' | 'assistant'; content: string };

const STARTERS = [
  'Give me a 30-second summary of Lalit',
  'What are his strongest skills?',
  'Tell me about the WildNetra project',
  'Why should we hire Lalit as a Data Analyst?',
  'ललित सध्या काय काम करतो?',
  'How do I contact him?',
];
const FOLLOW_UPS = ['What tools does he use daily?', 'Which certifications does he have?', 'Tell me about his education', 'What does he do outside work?'];

const VOICE_LANGS = [
  { code: 'en-IN', label: 'EN' },
  { code: 'mr-IN', label: 'मराठी' },
  { code: 'hi-IN', label: 'हिंदी' },
];
const STORE = 'jack-chat-v2';

// Minimal typing for the Web Speech API (not in the TS DOM lib everywhere)
type SR = { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };

export default function JackChat() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState(0);
  const [speak, setSpeak] = useState(false);
  const [copied, setCopied] = useState<number | null>(null);
  const [voiceOk, setVoiceOk] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const abort = useRef<AbortController | null>(null);
  const rec = useRef<SR | null>(null);
  const msgsRef = useRef<Msg[]>([]);
  msgsRef.current = msgs;

  // Restore this tab's conversation
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORE);
      if (saved) setMsgs(JSON.parse(saved));
    } catch {}
    setVoiceOk('webkitSpeechRecognition' in window || 'SpeechRecognition' in window);
    if (new URLSearchParams(location.search).get('jack')) setOpen(true);
  }, []);
  useEffect(() => {
    if (!busy) sessionStorage.setItem(STORE, JSON.stringify(msgs.slice(-30)));
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, busy]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => box.current?.focus(), 250);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    const mobile = window.matchMedia('(max-width: 639px)').matches;
    if (mobile) document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    if (!box.current) return;
    box.current.style.height = 'auto';
    box.current.style.height = `${Math.min(box.current.scrollHeight, 160)}px`;
  }, [input, open]);

  const say = useCallback(
    (text: string) => {
      if (!speak || !('speechSynthesis' in window)) return;
      const u = new SpeechSynthesisUtterance(text.replace(/[*_#`>\-]/g, ''));
      u.lang = /[ऀ-ॿ]/.test(text) ? 'hi-IN' : 'en-IN';
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    },
    [speak],
  );

  const send = useCallback(
    async (text: string) => {
      const q = text.trim();
      if (!q || busy) return;
      setInput('');
      setBusy(true);
      const history: Msg[] = [...msgsRef.current, { role: 'user', content: q }];
      setMsgs([...history, { role: 'assistant', content: '' }]);
      const setLast = (content: string) => setMsgs((m) => [...m.slice(0, -1), { role: 'assistant', content }]);
      const ctrl = new AbortController();
      abort.current = ctrl;
      let out = '';
      try {
        const res = await fetch('/api/jack', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: history }),
          signal: ctrl.signal,
        });
        if (!res.ok || !res.body) {
          const j = await res.json().catch(() => null);
          setLast(j?.error ?? 'Sorry, something went wrong. Please try again.');
          return;
        }
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          out += dec.decode(value, { stream: true });
          setLast(out);
        }
        if (!out.trim()) setLast("Sorry, I couldn't come up with an answer. Please try rephrasing.");
        else say(out);
      } catch {
        setLast(ctrl.signal.aborted ? out.trim() || 'Stopped.' : "Sorry, I couldn't connect. Please check your internet and try again.");
      } finally {
        abort.current = null;
        setBusy(false);
      }
    },
    [busy, say],
  );

  // Other parts of the page open Jack (optionally with a question)
  useEffect(() => {
    const onOpen = (e: Event) => {
      setOpen(true);
      const q = (e as CustomEvent<{ question?: string }>).detail?.question;
      if (q) setTimeout(() => send(q), 300);
    };
    window.addEventListener('jack:open', onOpen);
    return () => window.removeEventListener('jack:open', onOpen);
  }, [send]);

  const toggleMic = () => {
    if (listening) return rec.current?.stop();
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Ctor) return;
    const r = new Ctor();
    r.lang = VOICE_LANGS[voiceLang].code;
    r.interimResults = true;
    r.continuous = false;
    let finalText = '';
    r.onresult = (e) => {
      finalText = Array.from(e.results as ArrayLike<ArrayLike<{ transcript: string }>>).map((x) => x[0].transcript).join('');
      setInput(finalText);
    };
    r.onend = () => {
      setListening(false);
      if (finalText.trim()) send(finalText);
    };
    r.onerror = () => setListening(false);
    rec.current = r;
    setListening(true);
    r.start();
  };

  const reset = () => {
    abort.current?.abort();
    speechSynthesis?.cancel?.();
    setMsgs([]);
    setInput('');
    box.current?.focus();
  };

  const last = msgs[msgs.length - 1];
  const thinking = busy && last?.role === 'assistant' && !last.content;

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setOpen(true)}
            aria-label="Chat with Jack, Lalit's AI assistant"
            className="fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-full border border-white/10 bg-neutral-950/80 p-1.5 pr-4 shadow-[0_10px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl md:bottom-6 md:right-6"
            style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}
          >
            <JackLogo size={40} />
            <span className="text-left">
              <span className="block text-sm font-semibold text-white">Ask Jack</span>
              <span className="block text-[10px] text-white/50">AI about Lalit</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.97 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="fixed inset-0 z-[85] flex flex-col overflow-hidden bg-white sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[min(680px,calc(100dvh-3rem))] sm:w-[420px] sm:rounded-3xl sm:shadow-[0_30px_80px_rgba(0,0,0,0.55)]"
            role="dialog"
            aria-label="Chat with Jack"
          >
            {/* Header */}
            <div className="flex items-center gap-2 border-b border-neutral-100 px-3 py-2.5" style={{ paddingTop: 'max(0.625rem, env(safe-area-inset-top))' }}>
              <button onClick={reset} aria-label="New chat" title="New chat" className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900">
                <FiRefreshCw size={16} />
              </button>
              <div className="flex flex-1 items-center justify-center gap-2.5">
                <JackLogo size={26} active={busy} />
                <div>
                  <p className="font-semibold leading-tight text-neutral-900">Jack</p>
                  <p className="text-[11px] text-neutral-500">{busy ? 'Thinking...' : "Lalit's AI assistant"}</p>
                </div>
              </div>
              <button
                onClick={() => (setSpeak((s) => !s), speechSynthesis?.cancel?.())}
                aria-label={speak ? 'Turn off voice replies' : 'Read replies aloud'}
                title={speak ? 'Voice replies on' : 'Voice replies off'}
                className={`rounded-full p-2 hover:bg-neutral-100 ${speak ? 'text-teal-600' : 'text-neutral-400'}`}
              >
                {speak ? <FiVolume2 size={16} /> : <FiVolumeX size={16} />}
              </button>
              <button onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900">
                <FiX size={18} />
              </button>
            </div>

            {/* Messages */}
            <div ref={list} data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-4 py-5">
              {msgs.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <JackLogo size={64} />
                  <h3 className="mt-4 text-xl font-semibold text-neutral-900">How can I help you today?</h3>
                  <p className="mt-1 max-w-[280px] text-sm text-neutral-500">
                    Ask me anything about Lalit: skills, projects, experience, or how to reach him. English, मराठी or हिंदी.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-2">
                    {STARTERS.map((s) => (
                      <button key={s} onClick={() => send(s)} className="rounded-full border border-neutral-200 px-3 py-1.5 text-xs text-neutral-700 transition hover:border-teal-400 hover:bg-teal-50">
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {msgs.map((m, i) =>
                    m.role === 'user' ? (
                      <div key={i} className="flex justify-end">
                        <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-neutral-900 px-4 py-2.5 text-[15px] text-white">{m.content}</p>
                      </div>
                    ) : (
                      <div key={i} className="group flex gap-2.5">
                        <span className="mt-0.5 shrink-0">
                          <JackLogo size={24} active={busy && i === msgs.length - 1} />
                        </span>
                        <div className="min-w-0 flex-1">
                          {m.content ? (
                            <div className="jack-md text-[15px] leading-relaxed text-neutral-800">
                              <ReactMarkdown
                                components={{ a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> }}
                              >
                                {m.content}
                              </ReactMarkdown>
                            </div>
                          ) : (
                            <div className="flex gap-1 py-2">
                              {[0, 1, 2].map((d) => (
                                <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-neutral-300" style={{ animationDelay: `${d * 0.15}s` }} />
                              ))}
                            </div>
                          )}
                          {m.content && !(busy && i === msgs.length - 1) && (
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(m.content);
                                setCopied(i);
                                setTimeout(() => setCopied(null), 1200);
                              }}
                              className="mt-1 rounded p-1 text-neutral-400 opacity-0 transition hover:text-neutral-700 group-hover:opacity-100"
                              aria-label="Copy answer"
                            >
                              {copied === i ? <FiCheck size={13} /> : <FiCopy size={13} />}
                            </button>
                          )}
                        </div>
                      </div>
                    ),
                  )}
                  {!busy && last?.role === 'assistant' && (
                    <div className="flex flex-wrap gap-2 pl-8">
                      {FOLLOW_UPS.filter((f) => !msgs.some((m) => m.content === f))
                        .slice(0, 3)
                        .map((f) => (
                          <button key={f} onClick={() => send(f)} className="rounded-full border border-neutral-200 px-3 py-1 text-xs text-neutral-600 hover:border-teal-400 hover:bg-teal-50">
                            {f}
                          </button>
                        ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Composer */}
            <div className="px-3 pb-3" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
              <form
                onSubmit={(e) => (e.preventDefault(), send(input))}
                className="flex items-end gap-1.5 rounded-[26px] bg-white py-1.5 pl-4 pr-1.5 shadow-[0_4px_20px_rgba(0,0,0,0.06)] ring-1 ring-neutral-200 focus-within:ring-neutral-300"
              >
                <textarea
                  ref={box}
                  value={input}
                  rows={1}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      send(input);
                    }
                  }}
                  placeholder={listening ? 'Listening...' : 'Ask about Lalit…'}
                  aria-label="Message Jack"
                  maxLength={1000}
                  className="max-h-40 flex-1 resize-none bg-transparent py-2 text-[15px] text-neutral-900 outline-none placeholder:text-neutral-400"
                />
                {voiceOk && (
                  <div className="flex items-center">
                    <button
                      type="button"
                      onClick={() => setVoiceLang((v) => (v + 1) % VOICE_LANGS.length)}
                      title="Voice language"
                      className="px-1 text-[10px] font-semibold text-neutral-400 hover:text-neutral-700"
                    >
                      {VOICE_LANGS[voiceLang].label}
                    </button>
                    <button
                      type="button"
                      onClick={toggleMic}
                      aria-label={listening ? 'Stop listening' : 'Speak your question'}
                      className={`flex h-9 w-9 items-center justify-center rounded-full ${listening ? 'animate-pulse bg-rose-500 text-white' : 'text-neutral-500 hover:bg-neutral-100'}`}
                    >
                      {listening ? <FiMicOff size={16} /> : <FiMic size={16} />}
                    </button>
                  </div>
                )}
                {busy ? (
                  <button type="button" onClick={() => abort.current?.abort()} aria-label="Stop generating" className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-900 text-white">
                    <FiSquare size={12} fill="currentColor" />
                  </button>
                ) : (
                  <button type="submit" disabled={!input.trim()} aria-label="Send" className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-900 text-white transition disabled:bg-neutral-200">
                    <FiArrowUp size={18} />
                  </button>
                )}
              </form>
              <p className="mt-2 text-center text-[10px] text-neutral-400">
                {thinking ? 'Jack is reading Lalit’s profile…' : 'Jack can make mistakes. Check important details with Lalit.'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
