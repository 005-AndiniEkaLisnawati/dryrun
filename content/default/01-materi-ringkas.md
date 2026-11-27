# 01 — Materi Ringkas Front-end (Next.js / React / TypeScript)

Versi acuan: **React 19**, **Next.js 15–16 (App Router)**, **TypeScript 5**. Hal yang beda antar versi ditandai ⚠️.

---

## ⏱️ Cheat Sheet 30 Menit (baca ini dulu kalau waktunya mepet)

**JavaScript**
- `let`/`const` block-scoped; `var` function-scoped dan di-hoist (nilainya `undefined` sebelum baris deklarasi). `let`/`const` diakses sebelum deklarasi → `ReferenceError` (Temporal Dead Zone).
- `==` melakukan konversi tipe, `===` tidak. `null == undefined` → `true`, `null === undefined` → `false`. `NaN === NaN` → `false` (pakai `Number.isNaN`).
- `typeof null` → `"object"`, `typeof []` → `"object"` (pakai `Array.isArray`), `typeof function(){}` → `"function"`.
- Falsy: `false, 0, -0, 0n, "", null, undefined, NaN`. Semua yang lain truthy (termasuk `[]`, `{}`, `"0"`).
- `??` hanya fallback untuk `null`/`undefined`; `||` fallback untuk semua falsy. `0 ?? 5` → `0`, `0 || 5` → `5`.
- Event loop: sync code → **microtask** (Promise `.then`, `queueMicrotask`, `await` lanjutan) → **macrotask** (`setTimeout`, `setInterval`). Jadi `console.log(1); setTimeout(()=>log(2)); Promise.resolve().then(()=>log(3)); log(4)` → `1 4 3 2`.
- Array method: `map` (transform, panjang sama), `filter` (pilih), `reduce` (akumulasi), `find` (elemen pertama / `undefined`), `some`/`every` (boolean), `forEach` (tidak return, tidak bisa di-`await` dengan benar).
- Mutating: `push, pop, shift, unshift, splice, sort, reverse`. Non-mutating: `map, filter, slice, concat, toSorted, toReversed`, spread `[...arr]`.
- Spread / object copy itu **shallow**. Deep copy: `structuredClone(obj)`.
- `Promise.all` gagal kalau satu reject; `Promise.allSettled` menunggu semua; `Promise.race` hasil pertama yang selesai; `Promise.any` resolve pertama yang sukses.
- Arrow function tidak punya `this` sendiri (ambil dari scope luar), tidak punya `arguments`, tidak bisa `new`.
- Closure: fungsi "mengingat" variabel dari scope tempat ia dibuat.

**TypeScript**
- `interface` bisa di-extend & di-merge (declaration merging); `type` bisa union/intersection/mapped type. Untuk props komponen keduanya OK.
- `unknown` aman (harus dipersempit dulu), `any` mematikan pengecekan, `never` = tidak pernah terjadi.
- Utility: `Partial<T>`, `Required<T>`, `Readonly<T>`, `Pick<T,K>`, `Omit<T,K>`, `Record<K,V>`, `ReturnType<F>`, `Awaited<T>`.
- Narrowing: `typeof`, `instanceof`, `in`, discriminated union (`type: 'success' | 'error'`).
- Generic: `function first<T>(arr: T[]): T | undefined`.

**React**
- State berubah → komponen re-render. Jangan mutasi state langsung: `setItems([...items, x])`, bukan `items.push(x)`.
- `key` di list harus **stabil & unik** (id dari data), bukan index kalau list bisa berubah urutan/dihapus.
- `useEffect(fn, [])` jalan sekali setelah mount (di Strict Mode dev: mount→unmount→mount, jadi efek jalan 2x). Return function = cleanup.
- Dependency array: semua nilai reaktif yang dipakai di effect harus dimasukkan.
- `useMemo` cache **nilai**, `useCallback` cache **fungsi**, `React.memo` cache **komponen** (skip re-render jika props sama secara shallow).
- `useRef` menyimpan nilai yang berubah **tanpa** re-render (atau referensi DOM).
- Controlled input: `value` + `onChange` dari state. Uncontrolled: `defaultValue` + ref / FormData.
- Lifting state up: state yang dipakai dua komponen saudara dipindah ke parent terdekat.
- Context untuk data "global" yang jarang berubah (tema, user). Untuk state kompleks: Zustand / Redux Toolkit; untuk data server: TanStack Query / SWR.

**Next.js (App Router)**
- Folder `app/` = routing. `page.tsx` = halaman, `layout.tsx` = layout bersama (tidak re-mount saat navigasi), `loading.tsx` = UI loading (Suspense), `error.tsx` = error boundary (**wajib `'use client'`**), `not-found.tsx`, `route.ts` = API endpoint (Route Handler).
- Dynamic route: `app/users/[id]/page.tsx`. Catch-all: `[...slug]`. Route group (tidak masuk URL): `(auth)`.
- Default komponen di `app/` = **Server Component**. Tambah `'use client'` di atas file untuk pakai state, effect, event handler, browser API.
- Server Component bisa `async` dan `await fetch()` langsung; tidak bisa pakai `useState`/`useEffect`/`onClick`.
- ⚠️ Next 15+: `params` dan `searchParams` adalah **Promise** → `const { id } = await params`.
- ⚠️ Next 15+: `fetch` **tidak di-cache secara default**. Untuk cache: `fetch(url, { cache: 'force-cache' })` atau `{ next: { revalidate: 60 } }` (ISR).
- Navigasi: `<Link href="/x">`; programatik di client: `useRouter()` dari **`next/navigation`** (bukan `next/router` — itu Pages Router).
- Hooks client: `useRouter`, `usePathname`, `useSearchParams`, `useParams`.
- Server Actions: fungsi `async` dengan `'use server'`, bisa dipakai di `<form action={fn}>`.
- Env var: hanya yang berawalan `NEXT_PUBLIC_` yang terbaca di browser.
- ⚠️ Next 16: `middleware.ts` diganti nama jadi `proxy.ts` (fungsinya sama: jalan sebelum request, misal cek auth/redirect). Di Next 15 masih `middleware.ts`.
- Rendering: **SSR** (render per request), **SSG** (render saat build), **ISR** (statis + revalidate berkala), **CSR** (render di browser).
- `next/image` → optimasi gambar otomatis (lazy load, ukuran responsif, mencegah layout shift — perlu `width`/`height` atau `fill`).
- Metadata SEO: `export const metadata = { title, description }` atau `generateMetadata()`.

**REST API & HTTP**
- `GET` ambil, `POST` buat, `PUT` ganti seluruhnya, `PATCH` ubah sebagian, `DELETE` hapus. `GET`, `PUT`, `DELETE` idempotent; `POST` tidak.
- Status: `200 OK`, `201 Created`, `204 No Content`, `400 Bad Request`, `401 Unauthorized` (belum login/token invalid), `403 Forbidden` (login tapi tidak punya izin), `404 Not Found`, `409 Conflict`, `422 Unprocessable` (validasi gagal), `500 Internal Server Error`.
- `fetch` **tidak reject** pada 4xx/5xx — harus cek `res.ok` sendiri. Reject hanya pada network error.
- Kirim JSON: `headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)`.
- CORS = kebijakan browser; diatur di **server** (header `Access-Control-Allow-Origin`), bukan di frontend.

**Auth**
- Token disimpan paling aman di **cookie `HttpOnly` + `Secure` + `SameSite`** (tidak bisa dibaca JS → aman dari XSS). `localStorage` bisa dicuri lewat XSS.
- JWT = header.payload.signature (base64url). Payload **bisa dibaca siapa saja**, jangan taruh password/rahasia.
- Access token pendek umurnya, refresh token untuk minta access token baru.
- Proteksi route di Next: cek session di middleware/proxy atau di server component / layout lalu `redirect('/login')`.
- 401 dari API → logout / refresh token; 403 → tampilkan "tidak punya akses".

**CSS & Responsive**
- Box model: content → padding → border → margin. `box-sizing: border-box` = width termasuk padding & border.
- Specificity: inline > `#id` > `.class`/`[attr]`/`:hover` > `element`. `!important` menang semua (hindari).
- Flexbox = 1 dimensi (baris ATAU kolom). Grid = 2 dimensi.
- `justify-content` = sumbu utama, `align-items` = sumbu silang (pada flex).
- `position`: `relative` (geser dari posisi normal, jadi acuan untuk absolute), `absolute` (relatif ke ancestor terdekat yang positioned), `fixed` (relatif viewport), `sticky`.
- Mobile-first: style dasar untuk mobile, lalu `@media (min-width: 768px) {...}`. Tailwind: `md:flex` = berlaku di ≥768px.
- Wajib di `<head>`: `<meta name="viewport" content="width=device-width, initial-scale=1">` (Next.js menambahkan otomatis).
- Unit: `rem` relatif ke font root, `em` relatif ke font parent, `%` ke parent, `vh/vw` ke viewport.

**Testing**
- Unit test (fungsi/komponen terisolasi) → Jest / Vitest + **React Testing Library**. E2E (alur user di browser) → Playwright / Cypress.
- RTL: query berdasarkan apa yang user lihat: `getByRole`, `getByLabelText`, `getByText`. `getBy` throw jika tidak ada, `queryBy` return `null`, `findBy` async (Promise).
- Interaksi: `userEvent.click`, `userEvent.type` (lebih realistis dari `fireEvent`).
- Mock API: `jest.fn()` / `vi.fn()`, atau MSW (Mock Service Worker).

**Git**
- `git checkout -b fitur-x` / `git switch -c fitur-x` buat branch. `git pull` = `fetch` + `merge`.
- `merge` menyimpan history + merge commit; `rebase` menulis ulang history jadi linear (jangan rebase branch yang sudah dipakai orang lain).
- `git stash` simpan perubahan sementara. `git revert <hash>` = commit baru pembatal (aman untuk branch publik). `git reset --hard` = buang perubahan (berbahaya).
- Konflik: edit file, hapus marker `<<<<<<< ======= >>>>>>>`, `git add`, lanjut commit / `git rebase --continue`.
- Pull Request + code review sebelum merge ke `main`/`develop`.

**Agile / Scrum**
- Role: **Product Owner** (prioritas backlog), **Scrum Master** (fasilitator, hapus hambatan), **Developers**.
- Event: Sprint (1–4 minggu), Sprint Planning, Daily Scrum (≤15 menit), Sprint Review (demo ke stakeholder), Sprint Retrospective (perbaikan proses tim).
- Artefak: Product Backlog, Sprint Backlog, Increment. User story: *"As a [role], I want [goal], so that [benefit]"* + acceptance criteria.
- "Definition of Done" = checklist kapan item dianggap selesai (code review, test lulus, dll).
- JIRA: Epic → Story → Task/Sub-task, Bug; board To Do / In Progress / In Review / Done.

---

## 1. JavaScript — lebih dalam

### Closure (sering keluar)
```js
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i));   // 3 3 3
for (let i = 0; i < 3; i++) setTimeout(() => console.log(i));   // 0 1 2
```
`var` hanya satu variabel untuk seluruh loop; `let` membuat binding baru tiap iterasi.

### `this`
```js
const obj = {
  name: 'A',
  regular() { return this.name },       // 'A' jika dipanggil obj.regular()
  arrow: () => this?.name,               // bukan obj — arrow ambil this dari luar
};
const f = obj.regular; f();              // this hilang → undefined (strict mode)
```

### async/await & error handling
```js
async function getUser(id) {
  try {
    const res = await fetch(`/api/users/${id}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error(err);
    throw err; // lempar lagi agar pemanggil tahu
  }
}
// Paralel (lebih cepat) vs sekuensial:
const [a, b] = await Promise.all([getUser(1), getUser(2)]);
```
`await` di dalam `forEach` **tidak** ditunggu. Pakai `for...of` (berurutan) atau `Promise.all(arr.map(...))` (paralel).

### Destructuring, rest, optional chaining
```js
const { name, address: { city } = {}, ...rest } = user;
const firstTag = post?.tags?.[0] ?? 'none';
```

### Debounce vs Throttle
- **Debounce**: jalan setelah user *berhenti* selama X ms (search input).
- **Throttle**: jalan maksimal sekali tiap X ms (scroll, resize).

## 2. React — pola yang dinilai

### Fetch data di Client Component (dengan loading, error, race condition)
```tsx
'use client';
import { useEffect, useState } from 'react';

type User = { id: number; name: string; email: string };

export default function UserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch('https://jsonplaceholder.typicode.com/users', { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setUsers(await res.json());
      } catch (e) {
        if ((e as Error).name !== 'AbortError') setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    })();
    return () => controller.abort(); // cleanup: batalkan request saat unmount
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p role="alert">Error: {error}</p>;
  if (users.length === 0) return <p>Tidak ada data.</p>;
  return <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>;
}
```
Tiga state wajib: **loading, error, empty**. Ini sering jadi poin penilaian.

### Fetch data di Server Component (cara "Next.js")
```tsx
// app/users/page.tsx — Server Component, tanpa useEffect
type User = { id: number; name: string };

export default async function UsersPage() {
  const res = await fetch('https://jsonplaceholder.typicode.com/users', { next: { revalidate: 60 } });
  if (!res.ok) throw new Error('Gagal memuat users'); // ditangkap app/users/error.tsx
  const users: User[] = await res.json();
  return <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>;
}
```

### Dynamic route (Next 15+)
```tsx
// app/users/[id]/page.tsx
import { notFound } from 'next/navigation';

export default async function UserDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`);
  if (res.status === 404) notFound();
  const user = await res.json();
  return <h1>{user.name}</h1>;
}
```

### Form + validasi (controlled)
```tsx
'use client';
import { useState, type FormEvent } from 'react';

export function LoginForm({ onSubmit }: { onSubmit: (d: { email: string; password: string }) => Promise<void> }) {
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const e: Record<string, string> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) e.email = 'Email tidak valid';
    if (values.password.length < 8) e.password = 'Minimal 8 karakter';
    return e;
  }

  async function handleSubmit(ev: FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setSubmitting(true);
    try { await onSubmit(values); } finally { setSubmitting(false); }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor="email">Email</label>
      <input id="email" value={values.email}
        onChange={e => setValues(v => ({ ...v, email: e.target.value }))} />
      {errors.email && <p role="alert">{errors.email}</p>}

      <label htmlFor="password">Password</label>
      <input id="password" type="password" value={values.password}
        onChange={e => setValues(v => ({ ...v, password: e.target.value }))} />
      {errors.password && <p role="alert">{errors.password}</p>}

      <button disabled={submitting}>{submitting ? 'Memproses...' : 'Login'}</button>
    </form>
  );
}
```
Di proyek nyata biasanya pakai **React Hook Form + Zod**. Validasi di frontend untuk UX; validasi di **backend tetap wajib** (keamanan).

### Reusable component + design system
```tsx
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
};
export function Button({ variant = 'primary', loading, children, disabled, ...rest }: ButtonProps) {
  return (
    <button className={`btn btn-${variant}`} disabled={disabled || loading} {...rest}>
      {loading ? 'Loading…' : children}
    </button>
  );
}
```
Prinsip: props jelas & bertipe, default value, teruskan sisa props (`...rest`), tidak hard-code warna (pakai token/variable).

### Performa
- Hindari re-render berlebih: `React.memo`, `useMemo`, `useCallback` (hanya jika terbukti perlu).
- Code splitting: `next/dynamic` / `React.lazy` untuk komponen berat.
- `next/image`, `next/font`, server components (kurangi JS di browser).
- Virtualisasi list panjang (react-window / TanStack Virtual).
- Core Web Vitals: **LCP** (loading konten terbesar), **INP** (responsivitas interaksi — menggantikan FID sejak 2024), **CLS** (pergeseran layout).

### Aksesibilitas (sering muncul di soal "best practice")
- Pakai elemen semantik (`<button>`, `<nav>`, `<main>`), bukan `<div onClick>`.
- `<label htmlFor>` untuk input, `alt` untuk gambar, kontras warna cukup, bisa dipakai keyboard.

## 3. State management — kapan pakai apa
| Jenis state | Solusi |
|---|---|
| Lokal satu komponen | `useState` / `useReducer` |
| Dipakai beberapa komponen dekat | lift state up ke parent |
| Global, jarang berubah (tema, user login) | Context |
| Global, sering berubah / kompleks | Zustand / Redux Toolkit |
| Data dari server (cache, refetch, loading) | TanStack Query / SWR |
| Di URL (filter, page, search) | `searchParams` |

## 4. Kosakata bahasa Inggris yang sering dipakai di soal
*idempotent, side effect, hydration (menyambungkan HTML dari server dengan JS di client), prop drilling (meneruskan props berlapis-lapis), single source of truth, separation of concerns, acceptance criteria, regression, edge case, race condition, memoization.*
