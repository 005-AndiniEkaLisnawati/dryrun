# 02 — Latihan Soal Pilihan Ganda (45 soal)

Kerjakan dulu semuanya, catat jawabanmu, **baru** lihat kunci di bawah. Target: ≥ 38/45 (≈85%). Waktu: ±1 menit per soal.

---

## A. JavaScript (1–12)

**1.** Output kode ini?
```js
console.log(typeof null, typeof [], typeof undefined);
```
A. `null array undefined` B. `object object undefined` C. `object array undefined` D. `null object undefined`

**2.** Output kode ini?
```js
console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');
```
A. A B C D B. A D B C C. A D C B D. A C D B

**3.** Output kode ini?
```js
for (var i = 0; i < 3; i++) { setTimeout(() => console.log(i), 0); }
```
A. 0 1 2 B. 3 3 3 C. 2 2 2 D. undefined ×3

**4.** Nilai `x`?
```js
const x = 0 ?? 10;
```
A. 10 B. 0 C. undefined D. null

**5.** Manakah method array yang **mengubah** array aslinya?
A. `map` B. `filter` C. `slice` D. `sort`

**6.** Hasil kode ini?
```js
const a = { user: { name: 'Rina' } };
const b = { ...a };
b.user.name = 'Budi';
console.log(a.user.name);
```
A. Rina B. Budi C. undefined D. Error

**7.** `fetch()` ke endpoint yang mengembalikan status 404 akan…
A. Melempar error (Promise reject)
B. Resolve, dengan `res.ok === false`
C. Resolve, dengan `res.ok === true`
D. Mengembalikan `null`

**8.** Hasil `[1, 2, 3].reduce((acc, n) => acc + n, 10)`?
A. 6 B. 16 C. 10 D. "10123"

**9.** Apa yang terjadi?
```js
console.log(x);
let x = 5;
```
A. `undefined` B. `5` C. `ReferenceError` D. `null`

**10.** Cara yang benar menjalankan 3 request **paralel** dan menunggu semuanya?
A. `arr.forEach(async id => await get(id))`
B. `for (const id of arr) await get(id)`
C. `await Promise.all(arr.map(id => get(id)))`
D. `await arr.map(id => get(id))`

**11.** Output?
```js
console.log([] == false, [] === false);
```
A. true true B. true false C. false false D. false true

**12.** Manakah yang **bukan** nilai falsy?
A. `0` B. `""` C. `"0"` D. `NaN`

## B. TypeScript (13–18)

**13.** Tipe yang **paling aman** untuk data JSON yang belum diketahui bentuknya:
A. `any` B. `unknown` C. `object` D. `never`

**14.** `Partial<User>` artinya…
A. Semua properti User jadi opsional
B. Semua properti jadi readonly
C. Hanya properti pertama yang diambil
D. Menghapus properti opsional

**15.** Ingin tipe User **tanpa** properti `password`:
A. `Pick<User, 'password'>` B. `Omit<User, 'password'>` C. `Exclude<User, 'password'>` D. `Partial<User>`

**16.** Kode ini error di baris mana?
```ts
type Result = { status: 'ok'; data: string } | { status: 'error'; message: string };
function show(r: Result) {
  if (r.status === 'ok') return r.data;     // baris 3
  return r.data;                             // baris 4
}
```
A. Baris 3 B. Baris 4 C. Keduanya D. Tidak ada error

**17.** Fungsi generik yang benar untuk mengambil elemen pertama array apa pun:
A. `function first(arr: any[]): any`
B. `function first<T>(arr: T[]): T | undefined`
C. `function first(arr: unknown[]): unknown[]`
D. `function first<T>(arr: T): T[]`

**18.** Perbedaan `interface` dan `type` yang benar:
A. `type` tidak bisa mendeskripsikan object
B. `interface` bisa di-merge (deklarasi dua kali dengan nama sama), `type` tidak
C. `interface` bisa union (`A | B`), `type` tidak
D. Tidak ada perbedaan sama sekali

## C. React (19–28)

**19.** Kenapa kode ini **tidak** memicu re-render?
```js
const [items, setItems] = useState([]);
function add(x) { items.push(x); setItems(items); }
```
A. `push` tidak boleh dipakai di React
B. Referensi array sama, React menganggap state tidak berubah
C. `setItems` harus di dalam useEffect
D. useState tidak bisa menyimpan array

**20.** Kapan `useEffect(() => {...}, [])` dijalankan (production)?
A. Setiap render B. Sekali setelah mount C. Sebelum render pertama D. Hanya saat unmount

**21.** Fungsi yang di-`return` dari `useEffect` digunakan untuk…
A. Mengembalikan nilai ke komponen
B. Cleanup (dijalankan sebelum effect berikutnya & saat unmount)
C. Menangani error
D. Memicu render ulang

**22.** `key` terbaik untuk list item user dari API:
A. `index` dari map B. `Math.random()` C. `user.id` D. `user.name`

**23.** Hook untuk menyimpan nilai yang berubah **tanpa** menyebabkan re-render:
A. `useState` B. `useMemo` C. `useRef` D. `useContext`

**24.** Beda `useMemo` dan `useCallback`:
A. `useMemo` menyimpan hasil nilai; `useCallback` menyimpan fungsi
B. `useMemo` untuk async; `useCallback` untuk sync
C. Sama persis
D. `useCallback` hanya untuk event handler form

**25.** Dua komponen saudara (sibling) butuh state yang sama. Solusi paling sederhana:
A. Duplikasi state di keduanya
B. Lift state up ke parent terdekat
C. Simpan di localStorage
D. Pakai global variable

**26.** Masalah "prop drilling" paling tepat diatasi dengan…
A. useEffect B. Context API / state manager C. useRef D. key

**27.** Dengan React Testing Library, query yang mengembalikan `null` (tidak throw) jika elemen tidak ada:
A. `getByText` B. `queryByText` C. `findByText` D. `getAllByText`

**28.** Kenapa `<div onClick={...}>` sebagai tombol dianggap praktik buruk?
A. Lebih lambat B. Tidak bisa diakses keyboard/screen reader secara default C. Tidak bisa di-style D. Tidak didukung React

## D. Next.js (29–37)

**29.** Di App Router, komponen di folder `app/` secara default adalah…
A. Client Component B. Server Component C. Static HTML D. API route

**30.** File apa yang dipakai untuk menampilkan UI saat halaman masih memuat data (Suspense)?
A. `loading.tsx` B. `pending.tsx` C. `spinner.tsx` D. `layout.tsx`

**31.** `error.tsx` di App Router harus…
A. Server Component B. Diawali `'use client'` C. Bernama `_error.tsx` D. Berada di folder `pages/`

**32.** Import `useRouter` yang benar di App Router:
A. `next/router` B. `next/navigation` C. `react-router` D. `next/link`

**33.** Di Next.js 15+, cara membaca `id` dari `app/products/[id]/page.tsx` (Server Component):
A. `const { id } = params` (sinkron)
B. `const { id } = await params`
C. `const id = useParams().id`
D. `const id = router.query.id`

**34.** Agar data `fetch` di-revalidate setiap 60 detik (ISR):
A. `fetch(url, { cache: 'no-store' })`
B. `fetch(url, { next: { revalidate: 60 } })`
C. `fetch(url, { revalidate: true })`
D. `setInterval(fetch, 60000)`

**35.** Environment variable yang bisa dibaca di browser harus berawalan…
A. `REACT_APP_` B. `PUBLIC_` C. `NEXT_PUBLIC_` D. `VITE_`

**36.** Membuat API endpoint `GET /api/users` di App Router:
A. `app/api/users/route.ts` dengan `export async function GET()`
B. `app/api/users/page.tsx`
C. `pages/api/users.tsx` dengan `export default function Page()`
D. `app/api/users/handler.ts`

**37.** Manakah yang **tidak bisa** dilakukan di Server Component?
A. `await fetch()` langsung
B. Membaca database / env secret
C. Memakai `useState` dan `onClick`
D. Me-render Client Component sebagai child

## E. HTTP, Auth, CSS, Git, Agile (38–45)

**38.** User sudah login tapi mengakses halaman admin tanpa izin. Status HTTP yang tepat:
A. 400 B. 401 C. 403 D. 404

**39.** Tempat penyimpanan token auth yang paling aman dari serangan XSS:
A. localStorage B. sessionStorage C. Cookie `HttpOnly; Secure; SameSite` D. Variabel global `window.token`

**40.** Error CORS di browser diselesaikan dengan…
A. Menambahkan header CORS di **server/API**
B. Menambahkan `mode: 'no-cors'` dan membaca JSON-nya
C. Menghapus `Content-Type`
D. Menggunakan `axios` alih-alih `fetch`

**41.** Dengan `box-sizing: border-box; width: 200px; padding: 20px; border: 5px`, lebar total elemen:
A. 200px B. 250px C. 240px D. 210px

**42.** Untuk layout **dua dimensi** (baris dan kolom sekaligus), paling tepat:
A. Flexbox B. CSS Grid C. float D. `display: inline`

**43.** Perintah Git untuk membatalkan commit yang **sudah di-push** ke branch bersama dengan aman:
A. `git reset --hard HEAD~1` lalu `push --force`
B. `git revert <hash>`
C. `git stash`
D. `git checkout <hash>`

**44.** Di Scrum, siapa yang bertanggung jawab memprioritaskan Product Backlog?
A. Scrum Master B. Product Owner C. Tech Lead D. QA

**45.** Event Scrum untuk membahas **perbaikan cara kerja tim** setelah sprint:
A. Sprint Review B. Daily Scrum C. Sprint Retrospective D. Sprint Planning

---
---
---

# 🔑 Kunci & Pembahasan

| No | Jawaban | Pembahasan |
|---|---|---|
| 1 | B | `typeof null` adalah bug historis → `"object"`; array juga object. |
| 2 | C | Sync dulu (A, D) → microtask Promise (C) → macrotask setTimeout (B). |
| 3 | B | `var` satu binding untuk seluruh loop; saat callback jalan, `i` sudah 3. |
| 4 | B | `??` hanya fallback untuk `null`/`undefined`. 0 bukan keduanya. |
| 5 | D | `sort` mengurutkan in-place. `toSorted()` adalah versi non-mutating. |
| 6 | B | Spread = shallow copy; `user` masih objek yang sama. Pakai `structuredClone` untuk deep copy. |
| 7 | B | `fetch` hanya reject untuk network error. Selalu cek `res.ok`. |
| 8 | B | 10 + 1 + 2 + 3 = 16. |
| 9 | C | `let` ada di Temporal Dead Zone sebelum baris deklarasi. |
| 10 | C | `forEach` tidak menunggu async; `for...of` berurutan (bukan paralel); D menghasilkan array Promise, bukan hasilnya. |
| 11 | B | `[] == false` → `"" == 0` → `0 == 0` → true. `===` beda tipe → false. |
| 12 | C | `"0"` string tidak kosong → truthy. |
| 13 | B | `unknown` memaksa narrowing sebelum dipakai; `any` mematikan pengecekan. |
| 14 | A | `Partial` membuat semua properti opsional (`?`). |
| 15 | B | `Omit` membuang key; `Pick` mengambil key; `Exclude` untuk union, bukan object. |
| 16 | B | Setelah cek `'ok'`, sisa tipe adalah `{status:'error'}` yang tidak punya `data`. |
| 17 | B | Generic mempertahankan tipe; array kosong → `undefined`. |
| 18 | B | Declaration merging hanya untuk `interface`. `type` bisa union; keduanya bisa object. |
| 19 | B | React membandingkan dengan `Object.is`; referensi sama → bail out. Pakai `setItems([...items, x])`. |
| 20 | B | Sekali setelah mount. (Di dev + Strict Mode, React sengaja mount-unmount-mount sehingga terlihat 2x.) |
| 21 | B | Cleanup: hapus listener, clear timer, abort fetch. |
| 22 | C | Stabil & unik. Index bermasalah jika list berubah urutan; random berubah tiap render; nama bisa duplikat. |
| 23 | C | `useRef().current` bisa diubah tanpa re-render. |
| 24 | A | `useCallback(fn, deps)` ≈ `useMemo(() => fn, deps)`. |
| 25 | B | Lifting state up → single source of truth. |
| 26 | B | Context (atau Zustand/Redux) menghindari meneruskan props berlapis. |
| 27 | B | `getBy` throw, `queryBy` null, `findBy` async. |
| 28 | B | `<button>` sudah fokus-able, merespon Enter/Space, dan punya role untuk screen reader. |
| 29 | B | Default Server Component; tambah `'use client'` untuk interaktivitas. |
| 30 | A | `loading.tsx` otomatis dibungkus `<Suspense>`. |
| 31 | B | Error boundary butuh fitur client (menerima `reset`). |
| 32 | B | `next/router` untuk Pages Router lama. |
| 33 | B | Sejak Next 15, `params` adalah Promise. `useParams` hanya di Client Component; `router.query` Pages Router. |
| 34 | B | `next.revalidate` dalam detik. `no-store` = selalu fresh tanpa cache. |
| 35 | C | `REACT_APP_` CRA, `VITE_` Vite. |
| 36 | A | Route Handler: file `route.ts`, export fungsi per method HTTP. |
| 37 | C | Hooks state & event handler hanya di Client Component. Server Component **boleh** merender Client Component. |
| 38 | C | 401 = belum terautentikasi; 403 = terautentikasi tapi tidak berhak. |
| 39 | C | `HttpOnly` tidak bisa dibaca JavaScript, sehingga tidak bisa dicuri lewat XSS. |
| 40 | A | CORS ditegakkan browser berdasarkan header dari server. `no-cors` membuat response "opaque" (tidak bisa dibaca). |
| 41 | A | Dengan `border-box`, padding & border sudah termasuk dalam 200px. (Dengan `content-box`: 200+40+10 = 250px.) |
| 42 | B | Grid 2D, Flexbox 1D. |
| 43 | B | `revert` membuat commit baru pembatal tanpa menulis ulang history publik. |
| 44 | B | Product Owner pemilik backlog. |
| 45 | C | Retrospective = proses tim; Review = demo produk ke stakeholder. |

**Skor kamu:** ___ / 45. Soal yang salah → baca ulang bagian terkait di `01-materi-ringkas.md`.
