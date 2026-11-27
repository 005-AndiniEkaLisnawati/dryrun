# 03 — Studi Kasus: Bikin Fitur ala Tes Coding / Take-home

Format ini meniru soal "implement UI dari requirement + integrasi REST API" yang sering muncul di tes front-end.
Coba kerjakan sendiri dulu (di kertas atau project Next.js kosong), baru bandingkan dengan jawaban referensi.

Untuk mencoba langsung:
```bash
npx create-next-app@latest latihan-studi-kasus --ts --app --tailwind --eslint
```
(Buat di folder terpisah, di luar repo DryRun.)

---

## Soal

**User story:** *As an admin, I want to see a list of employees with search and pagination, so that I can quickly find an employee.*

API: `GET https://jsonplaceholder.typicode.com/users` → array `{ id, name, email, phone, company: { name } }`.

**Acceptance criteria**
1. Tampilkan tabel: Name, Email, Company.
2. Ada input search (nama atau email, tidak case-sensitive), dengan **debounce 300ms**.
3. Pagination 5 data per halaman, tombol Prev/Next (disabled di ujung), info "Page X of Y".
4. Tampilkan state **loading**, **error** (dengan tombol "Retry"), dan **empty** ("No employees found").
5. Klik nama → ke halaman detail `/employees/[id]`.
6. Responsive: di layar kecil tabel bisa di-scroll horizontal.
7. TypeScript, komponen reusable.

**Bonus (nilai plus untuk level Middle):** search tersimpan di URL (`?q=`), unit test untuk fungsi filter/paginate.

---
---

## Jawaban referensi

### `lib/types.ts`
```ts
export interface Employee {
  id: number;
  name: string;
  email: string;
  phone: string;
  company: { name: string };
}
```

### `lib/employees.ts` — logic murni (mudah di-test)
```ts
import type { Employee } from './types';

export function filterEmployees(list: Employee[], query: string): Employee[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter(e => e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q));
}

export function paginate<T>(list: T[], page: number, perPage: number) {
  const totalPages = Math.max(1, Math.ceil(list.length / perPage));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * perPage;
  return { items: list.slice(start, start + perPage), page: current, totalPages };
}

export async function getEmployees(signal?: AbortSignal): Promise<Employee[]> {
  const res = await fetch('https://jsonplaceholder.typicode.com/users', { signal });
  if (!res.ok) throw new Error(`Failed to load employees (HTTP ${res.status})`);
  return res.json();
}
```

### `hooks/useDebounce.ts`
```ts
import { useEffect, useState } from 'react';

export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
```

### `components/Pagination.tsx` — reusable
```tsx
type Props = { page: number; totalPages: number; onChange: (page: number) => void };

export function Pagination({ page, totalPages, onChange }: Props) {
  return (
    <nav aria-label="Pagination" className="flex items-center gap-3">
      <button onClick={() => onChange(page - 1)} disabled={page <= 1}
        className="rounded border px-3 py-1 disabled:opacity-40">Prev</button>
      <span>Page {page} of {totalPages}</span>
      <button onClick={() => onChange(page + 1)} disabled={page >= totalPages}
        className="rounded border px-3 py-1 disabled:opacity-40">Next</button>
    </nav>
  );
}
```

### `app/employees/EmployeeTable.tsx` — Client Component
```tsx
'use client';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import type { Employee } from '@/lib/types';
import { filterEmployees, getEmployees, paginate } from '@/lib/employees';
import { useDebounce } from '@/hooks/useDebounce';
import { Pagination } from '@/components/Pagination';

const PER_PAGE = 5;

export default function EmployeeTable() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [data, setData] = useState<Employee[]>([]);
  const [status, setStatus] = useState<'loading' | 'error' | 'success'>('loading');
  const [error, setError] = useState('');
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [page, setPage] = useState(1);
  const debouncedQuery = useDebounce(query, 300);

  const load = useCallback(async (signal?: AbortSignal) => {
    setStatus('loading');
    try {
      setData(await getEmployees(signal));
      setStatus('success');
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
      setError((e as Error).message);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  // Bonus: sinkronkan search ke URL
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    if (debouncedQuery) params.set('q', debouncedQuery); else params.delete('q');
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    setPage(1); // search baru → kembali ke halaman 1
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery]);

  const filtered = useMemo(() => filterEmployees(data, debouncedQuery), [data, debouncedQuery]);
  const { items, page: current, totalPages } = paginate(filtered, page, PER_PAGE);

  if (status === 'loading') return <p aria-busy="true">Loading employees…</p>;
  if (status === 'error') {
    return (
      <div role="alert" className="space-y-2">
        <p>{error}</p>
        <button onClick={() => load()} className="rounded border px-3 py-1">Retry</button>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <label className="block">
        <span className="sr-only">Search employees</span>
        <input type="search" value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Search by name or email" className="w-full rounded border px-3 py-2 sm:w-80" />
      </label>

      {filtered.length === 0 ? (
        <p>No employees found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-[600px] w-full text-left">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Company</th></tr>
            </thead>
            <tbody>
              {items.map(emp => (
                <tr key={emp.id} className="border-t">
                  <td><Link href={`/employees/${emp.id}`} className="underline">{emp.name}</Link></td>
                  <td>{emp.email}</td>
                  <td>{emp.company.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={current} totalPages={totalPages} onChange={setPage} />
    </section>
  );
}
```

### `app/employees/page.tsx` — Server Component pembungkus
```tsx
import { Suspense } from 'react';
import EmployeeTable from './EmployeeTable';

export const metadata = { title: 'Employees' };

export default function EmployeesPage() {
  return (
    <main className="mx-auto max-w-4xl p-4">
      <h1 className="mb-4 text-2xl font-semibold">Employees</h1>
      {/* useSearchParams di client component perlu dibungkus Suspense agar build tidak gagal */}
      <Suspense fallback={<p>Loading…</p>}>
        <EmployeeTable />
      </Suspense>
    </main>
  );
}
```

### `app/employees/[id]/page.tsx` — detail (Server Component, Next 15+)
```tsx
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Employee } from '@/lib/types';

export default async function EmployeeDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`, { next: { revalidate: 300 } });
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error('Failed to load employee');
  const emp: Employee = await res.json();

  return (
    <main className="mx-auto max-w-xl p-4 space-y-2">
      <Link href="/employees" className="underline">← Back</Link>
      <h1 className="text-2xl font-semibold">{emp.name}</h1>
      <p>Email: {emp.email}</p>
      <p>Phone: {emp.phone}</p>
      <p>Company: {emp.company.name}</p>
    </main>
  );
}
```

### `app/employees/error.tsx`
```tsx
'use client';
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert">
      <p>Something went wrong: {error.message}</p>
      <button onClick={reset}>Try again</button>
    </div>
  );
}
```

### Unit test (Vitest / Jest — sintaks sama)
```ts
import { filterEmployees, paginate } from '@/lib/employees';

const list = [
  { id: 1, name: 'Rina', email: 'rina@mail.com', phone: '', company: { name: 'A' } },
  { id: 2, name: 'Budi', email: 'budi@mail.com', phone: '', company: { name: 'B' } },
];

test('filter case-insensitive by name or email', () => {
  expect(filterEmployees(list, 'AND')).toHaveLength(1);
  expect(filterEmployees(list, 'budi@')).toEqual([list[1]]);
  expect(filterEmployees(list, '  ')).toEqual(list);
});

test('paginate clamps page', () => {
  expect(paginate([1, 2, 3, 4, 5, 6], 2, 5)).toEqual({ items: [6], page: 2, totalPages: 2 });
  expect(paginate([1, 2], 99, 5).page).toBe(1);
  expect(paginate([], 1, 5)).toEqual({ items: [], page: 1, totalPages: 1 });
});
```

---

## Checklist penilai (pakai untuk menilai jawabanmu sendiri)
- [ ] Semua acceptance criteria terpenuhi
- [ ] Loading / error (+ retry) / empty state ada
- [ ] `res.ok` dicek, error ditangani, request di-abort saat unmount
- [ ] `key` stabil (`id`), state tidak dimutasi
- [ ] Logic dipisah dari UI (mudah di-test), komponen reusable
- [ ] Tipe TypeScript jelas, tanpa `any`
- [ ] Responsive & aksesibel (label, `<button>`, `role="alert"`)
- [ ] Nama variabel jelas, tidak ada `console.log` sisa
