# DryRun

Workspace latihan pre-assessment: visual cheat sheet, kuis pilihan ganda, studi kasus, flashcard English interview, dan coding drill.
Dibangun dengan Next.js 16 (App Router), TypeScript, Tailwind CSS 4, dan lucide-react.

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # cek TypeScript + build production
```

## Materi

| Path | Ikut di-commit? | Isi |
|---|---|---|
| `content/default/` | ✅ | Paket materi bawaan (contoh): `README.md`, `01`–`04*.md`, `coding/`. Ganti dengan materimu sendiri. |
| `examples/sample-assessment.md` | ✅ | Template format `.md` standar, dipakai jika `content/` tidak ada |

Aplikasi otomatis membaca file di `content/default/` saat halaman dirender.

### Format `.md` standar (untuk Upload/Paste & Export)

```md
# Judul

## Cheat Sheet
### Topik
- poin

## Soal Pilihan Ganda
### A. Topik (1–2)
**1.** Pertanyaan?
A. …
B. …
C. …
D. …

## Kunci & Pembahasan
| No | Jawaban | Pembahasan |
|---|---|---|
| 1 | B | … |
```

## Auto-Generate soal

Salin `.env.example` ke `.env.local`, lalu isi salah satu:

- `ANTHROPIC_API_KEY`: memakai Claude Opus 5.5 lewat `@anthropic-ai/sdk` (diprioritaskan jika keduanya ada)
- `OPENAI_API_KEY` (opsional `OPENAI_MODEL`, default `gpt-4.1-mini`)

Tanpa API key, `/api/generate` membalas `501` beserta prompt-nya, dan UI menampilkan tombol **Copy Prompt** supaya bisa ditempel manual ke chatbot.

## Struktur

```
app/            halaman (overview, cheatsheet, quiz, case, english, coding, session) + api/generate
components/     UI, diagram interaktif (components/diagrams), quiz engine
lib/            parser markdown, loader konten, topik/memory hook, format .md standar
content/        materi assessment (ikut ter-deploy)
examples/       template bawaan
```

Data pengguna (sesi custom, bookmark, checklist, status drill, tema) disimpan di `localStorage`.
# dryrun
