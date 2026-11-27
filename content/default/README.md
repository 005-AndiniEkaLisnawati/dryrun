# Paket Materi Bawaan

> Paket contoh yang ikut terpasang di DryRun. Ganti isi folder `content/default/` dengan materimu sendiri, atau buat sesi baru dari menu **Sesi Baru** untuk posisi apa pun.
>
> Opsional: tulis batas waktu assessment-mu di file ini dengan format `<tanggal> <Bulan> <tahun>, <jam>:<menit> WIB`. Hitung mundur akan muncul di header.

## Yang perlu kamu tahu dulu
Format pre-assessment tiap perusahaan berbeda. Paket contoh ini disusun dari:
1. **Kebutuhan umum lowongan web** (JavaScript, TypeScript, React, Next.js, REST API, state, validasi, auth, testing, Git, Agile/Scrum, bahasa Inggris).
2. **Format umum tes front-end online**: pilihan ganda (HTML/CSS/JS/React), soal coding singkat, kadang soal studi kasus / esai bahasa Inggris, kadang tes psikologi/kognitif.

Jadi baca dulu instruksi di halaman assessment (durasi, jumlah soal, boleh pindah tab atau tidak, kamera wajib atau tidak) **sebelum** klik mulai.

## Isi folder
| File | Isi | Waktu |
|---|---|---|
| `01-materi-ringkas.md` | Ringkasan materi + cheat sheet 30 menit | 45–60 mnt |
| `02-soal-pilihan-ganda.md` | 45 soal + kunci + pembahasan | 45 mnt |
| `03-studi-kasus-nextjs.md` | Soal "bikin fitur" ala live coding + jawaban referensi Next.js/TS | 45 mnt |
| `04-english-interview.md` | Latihan jawab pertanyaan dalam bahasa Inggris | 20 mnt |
| `coding/` | 7 latihan JS dengan test otomatis | 60–90 mnt |

## Cara pakai latihan coding
```bash
cd content/default/coding
npm test              # jalankan test terhadap jawabanmu (coding/exercises/)
npm run test:solution # cek kunci jawaban (coding/solutions/)
node --test tests/01-debounce.test.js   # satu soal saja
```
Tulis jawabanmu di `coding/exercises/*.js` (hapus baris `throw new Error('TODO')`). Lihat `solutions/` hanya setelah mencoba.
Tidak perlu `npm install` — hanya pakai Node bawaan (`node:test`, Node 18+).

## Tips saat assessment
- Siapkan: laptop dicas, internet stabil, ruangan tenang, tab lain ditutup (banyak platform mendeteksi pindah tab).
- Soal pilihan ganda: jangan terlalu lama di satu soal — tandai, lanjut, balik lagi.
- Soal coding: tulis versi yang **benar dulu**, baru dirapikan. Tangani kasus kosong / null / error.
- Kalau ada esai: jawab terstruktur (masalah → pendekatan → alasan → trade-off).

