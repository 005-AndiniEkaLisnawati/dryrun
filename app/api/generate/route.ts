import Anthropic from '@anthropic-ai/sdk';
import { buildGeneratePrompt } from '@/lib/standard-md';
import { parseQuiz } from '@/lib/parse-quiz';

export const runtime = 'nodejs';
export const maxDuration = 300;

const ANTHROPIC_MODEL = 'claude-opus-5-5';
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4.1-mini';

function stripFence(text: string) {
  return text
    .trim()
    .replace(/^```(?:markdown|md)?\s*\n/i, '')
    .replace(/\n```\s*$/, '')
    .trim();
}

async function generateWithAnthropic(prompt: string): Promise<string> {
  const client = new Anthropic(); // membaca ANTHROPIC_API_KEY dari env
  const stream = client.beta.messages.stream({
    model: ANTHROPIC_MODEL,
    max_tokens: 64000,
    thinking: { type: 'adaptive' },
    output_config: { effort: 'medium' },
    // jika model menolak (refusal), API otomatis mencoba model fallback
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    messages: [{ role: 'user', content: prompt }],
  });
  const message = await stream.finalMessage();
  if (message.stop_reason === 'refusal') throw new Error('Model menolak permintaan ini. Coba ubah teks kualifikasinya.');
  if (message.stop_reason === 'max_tokens') throw new Error('Output terpotong (max_tokens). Kurangi jumlah soal.');
  return message.content
    .map(b => (b.type === 'text' ? b.text : ''))
    .join('')
    .trim();
}

async function generateWithOpenAI(prompt: string): Promise<string> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model: OPENAI_MODEL, messages: [{ role: 'user', content: prompt }] }),
  });
  if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content?.trim() ?? '';
}

export async function POST(request: Request) {
  let body: { position?: string; qualifications?: string; count?: number };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Body harus JSON.' }, { status: 400 });
  }
  const position = body.position?.trim() ?? '';
  const qualifications = body.qualifications?.trim() ?? '';
  if (!position || !qualifications) {
    return Response.json({ error: 'Posisi dan kualifikasi wajib diisi.' }, { status: 422 });
  }
  const count = Math.min(45, Math.max(10, Number(body.count) || 30));
  const prompt = buildGeneratePrompt(position, qualifications, count);

  const provider = process.env.ANTHROPIC_API_KEY ? 'anthropic' : process.env.OPENAI_API_KEY ? 'openai' : null;
  if (!provider) {
    return Response.json(
      { error: 'NO_API_KEY', message: 'ANTHROPIC_API_KEY / OPENAI_API_KEY belum diisi di .env.local.', prompt },
      { status: 501 },
    );
  }

  try {
    const raw = provider === 'anthropic' ? await generateWithAnthropic(prompt) : await generateWithOpenAI(prompt);
    const markdown = stripFence(raw);
    const parsed = parseQuiz(markdown);
    if (parsed.questions.length === 0) {
      return Response.json({ error: 'Output model tidak berisi soal yang bisa diparsing.', markdown, prompt }, { status: 502 });
    }
    return Response.json({ provider, markdown, questionCount: parsed.questions.length, warnings: parsed.warnings });
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) {
      return Response.json({ error: 'ANTHROPIC_API_KEY tidak valid.', prompt }, { status: 401 });
    }
    if (err instanceof Anthropic.RateLimitError) {
      return Response.json({ error: 'Rate limit tercapai. Coba lagi sebentar.', prompt }, { status: 429 });
    }
    if (err instanceof Anthropic.APIError) {
      return Response.json({ error: `Anthropic API error ${err.status}: ${err.message}`, prompt }, { status: 502 });
    }
    return Response.json({ error: (err as Error).message, prompt }, { status: 502 });
  }
}
