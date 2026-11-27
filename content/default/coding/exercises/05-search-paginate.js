/**
 * SOAL 05 — search, sort, pagination (logic di balik tabel data)
 * queryProducts(products, { search = '', sortBy = 'name', order = 'asc', page = 1, perPage = 10 })
 * - search: cocokkan `name` (tidak case-sensitive, abaikan spasi di awal/akhir).
 * - sortBy: 'name' (alfabet, pakai localeCompare) atau 'price' (angka).
 * - order: 'asc' | 'desc'.
 * - page di-clamp ke rentang 1..totalPages. totalPages minimal 1.
 * - Return { data, page, totalPages, totalItems }. JANGAN mutasi `products`.
 */
export function queryProducts(products, options = {}) {
  throw new Error('TODO');
}
