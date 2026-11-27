# Contoh Sesi DryRun — Front-end Developer

> **Posisi:** Front-end Developer (contoh)
> **Kualifikasi:**
> React, TypeScript, REST API, Git

Ini adalah template bawaan DryRun. Materi pribadimu ada di `content/` (tidak ikut ter-commit).
Kamu bisa meng-upload file dengan format yang sama lewat halaman **Sesi Baru**.

## Cheat Sheet

### JavaScript
- `===` membandingkan nilai **dan** tipe; `==` melakukan konversi tipe.
- `fetch` tidak reject pada 4xx/5xx, jadi cek `res.ok`.
- Urutan event loop: kode sinkron → microtask (Promise) → macrotask (`setTimeout`).

### React
- Jangan mutasi state; buat objek/array baru.
- `key` pada list harus unik dan stabil.

### HTTP
- 401 = belum terautentikasi; 403 = sudah terautentikasi tetapi tidak berhak.

## Soal Pilihan Ganda

### A. JavaScript (1–2)

**1.** Output kode ini?
```js
console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
```
A. A B C
B. A C B
C. C A B
D. B A C

**2.** Hasil `0 ?? 10`?
A. 10
B. undefined
C. 0
D. null

### B. React (3–4)

**3.** Kenapa `items.push(x); setItems(items)` tidak memicu re-render?
A. `push` dilarang di React
B. Referensi array sama sehingga React menganggap state tidak berubah
C. `setItems` harus dipanggil di `useEffect`
D. State tidak bisa menyimpan array

**4.** `key` terbaik untuk item list dari API:
A. Index dari `map`
B. `Math.random()`
C. Nama item
D. `item.id`

### C. HTTP (5–5)

**5.** User sudah login tetapi tidak punya izin admin. Status yang tepat:
A. 401
B. 403
C. 404
D. 500

---

## Kunci & Pembahasan

| No | Jawaban | Pembahasan |
|---|---|---|
| 1 | B | Sinkron dulu (A), lalu microtask Promise (C), baru macrotask setTimeout (B). |
| 2 | C | `??` hanya fallback untuk `null`/`undefined`; 0 bukan keduanya. |
| 3 | B | React membandingkan referensi dengan `Object.is`; buat array baru: `[...items, x]`. |
| 4 | D | Key harus unik dan stabil; index bermasalah saat urutan berubah, random berubah tiap render. |
| 5 | B | 401 = belum terautentikasi; 403 = terautentikasi tetapi tidak berhak. |
