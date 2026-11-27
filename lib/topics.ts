/**
 * Kartu topik cheat sheet. Materi teksnya diambil dari 01-materi-ringkas.md (lewat `groupMatch` &
 * `deepMatch`); bagian di bawah (memory hook & jebakan) ditulis tangan agar mudah diingat.
 */

export type TopicId = 'js' | 'ts' | 'react' | 'next' | 'api' | 'css';

export interface TopicDef {
  id: TopicId;
  title: string;
  short: string;
  /** cocokkan nama blok **Nama** di bagian Cheat Sheet 30 Menit */
  groupMatch: RegExp;
  /** cocokkan judul section ## pendalaman */
  deepMatch?: RegExp;
  hooks: string[];
  traps: string[];
}

export const TOPICS: TopicDef[] = [
  {
    id: 'js',
    title: 'JavaScript & Async',
    short: 'JavaScript',
    groupMatch: /^javascript/i,
    deepMatch: /javascript/i,
    hooks: [
      '**Event loop = antrean bank.** Teller (call stack) harus kosong dulu. Lalu nasabah prioritas (*microtask*: Promise, `await`) dipanggil **semua**, baru satu nasabah biasa (*macrotask*: `setTimeout`).',
      '**`??` = "beneran kosong?"** (hanya `null`/`undefined`). **`||` = "falsy apa pun"** (termasuk `0` dan `""`).',
      '**`var` = satu ember untuk seluruh loop; `let` = ember baru setiap putaran.** Itulah kenapa hasilnya `3 3 3` vs `0 1 2`.',
      '**Closure = ransel.** Fungsi membawa variabel dari tempat ia lahir, walau dipanggil di tempat lain.',
      '**Spread = fotokopi sampul saja (shallow).** `structuredClone` = fotokopi seluruh buku (deep).',
    ],
    traps: [
      '`typeof null` → `"object"`, `typeof []` → `"object"`. Pakai `Array.isArray`.',
      '`fetch` **tidak** reject untuk 404/500, jadi selalu cek `res.ok`.',
      '`await` di dalam `forEach` tidak ditunggu. Pakai `for...of` (berurutan) atau `Promise.all` (paralel).',
      '`NaN === NaN` hasilnya `false`, jadi pakai `Number.isNaN`.',
      '`sort()` mengubah array asli; `toSorted()` tidak.',
      '`"0"`, `[]`, dan `{}` itu **truthy**.',
    ],
  },
  {
    id: 'ts',
    title: 'TypeScript',
    short: 'TypeScript',
    groupMatch: /^typescript/i,
    hooks: [
      '**`unknown` = paket belum dibuka** (wajib dicek dulu). **`any` = paket diterima tanpa dicek.**',
      '**Pick = pilih yang mau. Omit = buang yang tidak mau.** Partial = semua jadi opsional (`?`).',
      '**`interface` seperti lego** (bisa digabung lewat declaration merging); **`type` bisa "atau"** (union `A | B`).',
    ],
    traps: [
      '`Exclude` dipakai untuk **union**, bukan object. Untuk membuang properti, pakai `Omit`.',
      'Setelah narrowing (`if (r.status === "ok")`), cabang lainnya hanya punya properti dari tipe **sisanya**.',
      '`Partial` ≠ `Readonly`.',
    ],
  },
  {
    id: 'react',
    title: 'React Core: Render & Hooks',
    short: 'React',
    groupMatch: /^react/i,
    deepMatch: /react|state management/i,
    hooks: [
      '**Render = memasak** (menghitung JSX), **Commit = menyajikan** (update DOM), **Effect = cuci piring setelah makan** (jalan setelah layar tampil).',
      '**useMemo menyimpan HASIL masakan; useCallback menyimpan RESEP** (fungsinya).',
      '**useRef = kantong rahasia.** Isinya bisa berubah tanpa ada yang tahu (tidak memicu re-render).',
      '**State = foto (snapshot).** Untuk mengubahnya, ambil foto baru (`[...items, x]`), jangan coret foto lama.',
      '**`key` = KTP elemen list:** harus unik dan tidak berubah (pakai `id`).',
    ],
    traps: [
      '`items.push(x); setItems(items)` **tidak** re-render karena referensinya sama.',
      'Index dipakai sebagai `key` padahal list bisa diurutkan ulang atau dihapus.',
      'Di dev + Strict Mode, effect jalan 2x. Itu disengaja, bukan bug.',
      'Setelah `setCount(count + 1)`, nilai `count` di baris berikutnya **masih yang lama** (snapshot).',
      'Dependency array yang kurang lengkap menyebabkan *stale closure* (nilai basi).',
    ],
  },
  {
    id: 'next',
    title: 'Next.js 15–16 App Router',
    short: 'Next.js',
    groupMatch: /^next/i,
    hooks: [
      '**Default di `app/` = Server.** `\'use client\'` = paspor untuk masuk ke browser.',
      '**Next 15+: `params` itu janji (Promise)**, jadi harus di-`await`.',
      '**Next 15+: `fetch` tidak menyimpan cache otomatis.** Kalau ingin cache, minta sendiri (`force-cache` / `revalidate`).',
      '**Next 16: `middleware` ganti nama jadi `proxy`**, si "penjaga pintu" di depan aplikasi.',
      '**`NEXT_PUBLIC_` = "boleh dilihat publik"**, satu-satunya env yang terbaca di browser.',
    ],
    traps: [
      '`useRouter` di App Router berasal dari **`next/navigation`**, bukan `next/router`.',
      '`error.tsx` **wajib** `\'use client\'`.',
      'Server Component tidak boleh memakai `useState`/`onClick`, tapi **boleh** merender Client Component.',
      '`useSearchParams()` di Client Component perlu dibungkus `<Suspense>` agar build halaman statis tidak gagal.',
      'Env tanpa `NEXT_PUBLIC_` bernilai `undefined` di browser.',
    ],
  },
  {
    id: 'api',
    title: 'REST API & Auth',
    short: 'API & Auth',
    groupMatch: /rest|http|auth/i,
    hooks: [
      '**401 = "Kamu siapa?"** (belum login / token invalid). **403 = "Aku kenal kamu, tapi kamu tidak boleh masuk."**',
      '**2xx sukses · 3xx pindah · 4xx salah klien (kamu) · 5xx salah server (mereka).**',
      '**PUT = ganti seluruh lemari; PATCH = ganti satu laci.**',
      '**Access token = tiket masuk harian** (umurnya pendek). **Refresh token = kartu member** (umurnya panjang, disimpan di brankas HttpOnly).',
      '**HttpOnly = brankas yang tidak bisa dibuka JavaScript**, jadi aman dari XSS.',
    ],
    traps: [
      '`fetch` **tidak** throw untuk 4xx/5xx.',
      'CORS diperbaiki di **server** (header `Access-Control-Allow-Origin`), bukan dengan `mode: "no-cors"`.',
      'Payload JWT **bisa dibaca siapa saja** (base64url), jadi jangan taruh rahasia di dalamnya.',
      '`POST` tidak idempotent; `GET`, `PUT`, dan `DELETE` idempotent.',
      'Token di `localStorage` bisa dicuri lewat XSS.',
    ],
  },
  {
    id: 'css',
    title: 'CSS, Testing, Git & Scrum',
    short: 'CSS · Test · Git · Scrum',
    groupMatch: /css|testing|git|agile|scrum/i,
    hooks: [
      '**Flex = satu jalur** (baris ATAU kolom). **Grid = papan catur** (baris DAN kolom).',
      '**justify = arah jalan (sumbu utama); align = menyeberang (sumbu silang).**',
      '**Specificity seperti pangkat:** inline (jenderal) > `#id` (kolonel) > `.class` (kapten) > `element` (prajurit).',
      '**Piramida testing:** unit paling banyak di bawah (murah, cepat), E2E paling sedikit di puncak (mahal, lambat).',
      '**`revert` = koreksi dengan catatan baru** (aman). **`reset --hard` = merobek halaman** (berbahaya).',
      '**Review = produk (demo). Retro = proses (cara tim bekerja).**',
    ],
    traps: [
      'Dengan `border-box`, `width` **sudah termasuk** padding + border.',
      'Saat `flex-direction: column`, sumbunya berputar: `justify-content` jadi mengatur arah **vertikal**.',
      'Jangan `rebase` branch yang sudah dipakai orang lain.',
      'RTL: `getBy` throw, `queryBy` mengembalikan `null`, `findBy` async.',
      'Product Owner yang memprioritaskan backlog, **bukan** Scrum Master.',
    ],
  },
];

export const TOPIC_BY_ID = Object.fromEntries(TOPICS.map(t => [t.id, t])) as Record<TopicId, TopicDef>;

export function topicLabel(key: string, fallback?: string): string {
  return (TOPIC_BY_ID as Record<string, TopicDef | undefined>)[key]?.short ?? fallback ?? key;
}
