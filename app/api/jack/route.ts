import { buildSystemPrompt } from '@/lib/jack-knowledge';

// Jack - the portfolio's AI assistant. Streams plain text from Groq; the key never reaches the browser.
export const maxDuration = 30;

const MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
const MAX_TURNS = 12;
const MAX_MESSAGE_CHARS = 1000;
const RATE_LIMIT = { requests: 20, windowMs: 10 * 60 * 1000 }; // per IP, best effort (per instance)

const hits = new Map<string, number[]>();
const rateLimited = (ip: string) => {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT.windowMs);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > RATE_LIMIT.requests;
};

type ChatMessage = { role: 'user' | 'assistant'; content: string };

const cleanMessages = (input: unknown): ChatMessage[] | null => {
  if (!Array.isArray(input)) return null;
  const msgs = input
    .filter(
      (m): m is ChatMessage =>
        !!m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim() !== '',
    )
    .slice(-MAX_TURNS)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_MESSAGE_CHARS) }));
  return msgs.length && msgs[msgs.length - 1].role === 'user' ? msgs : null;
};

const json = (status: number, body: object) => Response.json(body, { status });

export async function POST(req: Request) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return json(500, { error: 'Jack is not configured yet.' });

  const ip = (req.headers.get('x-forwarded-for') ?? 'unknown').split(',')[0].trim();
  if (rateLimited(ip)) return json(429, { error: "You're asking a lot! Please wait a few minutes and try again." });

  const body = await req.json().catch(() => null);
  const messages = cleanMessages(body?.messages);
  if (!messages) return json(400, { error: 'Invalid request.' });

  const last = messages[messages.length - 1].content;
  const upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    signal: req.signal,
    body: JSON.stringify({
      model: MODEL,
      stream: true,
      reasoning_effort: 'low',
      temperature: 0.4,
      max_completion_tokens: 800,
      messages: [
        { role: 'system', content: await buildSystemPrompt() },
        ...messages,
        ...(/[ऀ-ॿ]/.test(last)
          ? [{ role: 'system', content: 'The visitor wrote in Devanagari (Marathi or Hindi). Reply in that same language, in Devanagari script.' }]
          : []),
      ],
    }),
  }).catch(() => null);

  if (upstream?.status === 429) return json(429, { error: 'Lots of people are chatting with me right now - please try again in a minute.' });
  if (!upstream?.ok || !upstream.body) return json(502, { error: 'Jack is having trouble right now. Please try again in a moment.' });

  // Relay only the answer text (not the model's reasoning) as a plain-text stream
  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = '';
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) return controller.close();
        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split('\n');
        buffer = parts.pop() ?? '';
        let out = '';
        for (const line of parts) {
          if (!line.startsWith('data:')) continue;
          const data = line.slice(5).trim();
          if (data === '[DONE]') continue;
          try {
            out += JSON.parse(data)?.choices?.[0]?.delta?.content ?? '';
          } catch {
            // keep-alives / partial lines
          }
        }
        if (out) return controller.enqueue(encoder.encode(out));
      }
    },
    cancel() {
      reader.cancel().catch(() => {});
    },
  });

  return new Response(stream, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no' },
  });
}
