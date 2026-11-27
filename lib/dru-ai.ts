/**
 * Klien chat "Tanya Dru". Dipanggil LANGSUNG dari browser ke server AI milik user
 * (default: Ollama di laptop sendiri), jadi tidak ada API key berbayar & tidak ada
 * server DryRun di tengah. Protokolnya OpenAI-compatible (/v1/chat/completions),
 * sehingga Ollama, LM Studio, llama.cpp, atau provider gratis lain bisa dipakai.
 */

export interface DruAiSettings {
  baseUrl: string;
  model: string;
  apiKey: string;
}

export const AI_SETTINGS_KEY = 'dryrun.ai';

export const AI_PRESETS = [
  { id: 'ollama', label: 'Ollama', baseUrl: 'http://localhost:11434/v1', model: 'qwen2.5:7b' },
  { id: 'lmstudio', label: 'LM Studio', baseUrl: 'http://localhost:1234/v1', model: '' },
] as const;

export const DEFAULT_AI: DruAiSettings = { baseUrl: AI_PRESETS[0].baseUrl, model: AI_PRESETS[0].model, apiKey: '' };

// Diuji dengan soal event loop: model 3B sering salah menjelaskan, 7B ke atas akurat.
export const MODEL_SUGGESTIONS = [
  { id: 'qwen2.5:7b', note: '±4,7 GB · disarankan: akurat & bahasa Indonesia rapi' },
  { id: 'hermes3', note: '±4,7 GB · Hermes 3 8B' },
  { id: 'hermes3:3b', note: '±2 GB · cepat, tapi penjelasan teknis sering keliru' },
];

export interface ChatMsg {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/** Konteks yang ikut dikirim: potongan materi yang sedang dibaca user. */
export interface DruContext {
  label: string;
  text: string;
  /** Saran pertanyaan khusus konteks ini (menggantikan saran umum). */
  suggestions?: string[];
}

export interface AskDetail {
  context?: DruContext;
  question?: string;
}

const ASK_EVENT = 'dru:ask';

/** Buka panel Dru dari komponen mana pun, opsional dengan konteks & pertanyaan. */
export function askDru(detail: AskDetail = {}) {
  window.dispatchEvent(new CustomEvent<AskDetail>(ASK_EVENT, { detail }));
}

export function onAskDru(cb: (d: AskDetail) => void) {
  const h = (e: Event) => cb((e as CustomEvent<AskDetail>).detail ?? {});
  window.addEventListener(ASK_EVENT, h);
  return () => window.removeEventListener(ASK_EVENT, h);
}

/** Model kecil punya jendela konteks sempit, jadi materi dipotong. */
const MAX_CONTEXT = 3500;

export function clampContext(text: string) {
  const clean = text.replace(/\n{3,}/g, '\n\n').trim();
  return clean.length > MAX_CONTEXT ? `${clean.slice(0, MAX_CONTEXT)}\n…(dipotong)` : clean;
}

export function systemPrompt(page: string, ctx: DruContext | null) {
  return [
    'Kamu adalah Dru, pelatih (coach) di DryRun: tempat latihan sebelum assessment kerja.',
    'Tugasmu menjelaskan materi sampai user benar-benar paham, bukan sekadar memberi jawaban.',
    'Aturan:',
    '- Jawab dalam bahasa Indonesia yang santai dan jelas. Istilah teknis tetap dalam bahasa Inggris.',
    '- Mulai dari inti jawabannya dalam 1-2 kalimat, lalu jelaskan langkah demi langkah.',
    '- Pakai analogi sehari-hari bila membantu, dan contoh kode pendek bila relevan.',
    '- Ringkas: maksimal ±200 kata kecuali user minta lebih detail.',
    '- Jadikan MATERI di bawah sebagai acuan utama. Kalau tidak yakin, bilang terus terang.',
    '- Tutup dengan satu pertanyaan singkat untuk mengecek pemahaman user.',
    '',
    `Halaman yang sedang dibuka: ${page}`,
    ctx ? `\nMATERI (${ctx.label}):\n"""\n${ctx.text}\n"""` : '',
  ].join('\n');
}

function endpoint(baseUrl: string, path: string) {
  return `${baseUrl.replace(/\/+$/, '')}${path}`;
}

function headers(s: DruAiSettings): HeadersInit {
  const h: Record<string, string> = { 'Content-Type': 'application/json' };
  // Tanpa key jangan kirim Authorization: menghindari preflight yang tidak perlu.
  if (s.apiKey.trim()) h.Authorization = `Bearer ${s.apiKey.trim()}`;
  return h;
}

export type AiErrorKind = 'unreachable' | 'model' | 'http';

export class DruAiError extends Error {
  constructor(
    public kind: AiErrorKind,
    message: string,
  ) {
    super(message);
  }
}

async function failFrom(res: Response, model: string): Promise<never> {
  let detail = '';
  try {
    const j = await res.json();
    detail = j?.error?.message ?? j?.error ?? '';
  } catch {
    /* bukan JSON */
  }
  if (res.status === 404 || /not found|pull/i.test(String(detail))) {
    throw new DruAiError('model', `Model "${model}" belum ada. ${detail}`.trim());
  }
  throw new DruAiError('http', `Server AI menjawab ${res.status}. ${detail}`.trim());
}

/** Stream jawaban token demi token (Server-Sent Events gaya OpenAI). */
export async function* streamChat(s: DruAiSettings, messages: ChatMsg[], signal?: AbortSignal): AsyncGenerator<string> {
  let res: Response;
  try {
    res = await fetch(endpoint(s.baseUrl, '/chat/completions'), {
      method: 'POST',
      headers: headers(s),
      body: JSON.stringify({ model: s.model, messages, stream: true, temperature: 0.4 }),
      signal,
    });
  } catch (e) {
    if ((e as Error).name === 'AbortError') return;
    throw new DruAiError('unreachable', 'Tidak bisa terhubung ke server AI.');
  }
  if (!res.ok || !res.body) await failFrom(res, s.model);

  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split('\n');
      buf = lines.pop() ?? '';
      for (const line of lines) {
        const data = line.replace(/^data:\s?/, '').trim();
        if (!line.startsWith('data:') || !data) continue;
        if (data === '[DONE]') return;
        try {
          const piece = JSON.parse(data)?.choices?.[0]?.delta?.content;
          if (piece) yield piece as string;
        } catch {
          /* baris parsial / keep-alive */
        }
      }
    }
  } catch (e) {
    if ((e as Error).name === 'AbortError') return;
    throw e;
  }
}

/** Cek koneksi & ambil daftar model yang sudah terpasang. */
export async function listModels(s: DruAiSettings): Promise<string[]> {
  let res: Response;
  try {
    res = await fetch(endpoint(s.baseUrl, '/models'), { headers: headers(s), signal: AbortSignal.timeout(4000) });
  } catch {
    throw new DruAiError('unreachable', 'Tidak bisa terhubung ke server AI.');
  }
  if (!res.ok) await failFrom(res, s.model);
  const j = await res.json();
  return ((j?.data ?? []) as { id: string }[]).map(m => m.id);
}
