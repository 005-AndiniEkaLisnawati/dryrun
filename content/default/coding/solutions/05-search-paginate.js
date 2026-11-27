export function queryProducts(products, { search = '', sortBy = 'name', order = 'asc', page = 1, perPage = 10 } = {}) {
  const q = search.trim().toLowerCase();
  const filtered = q ? products.filter(p => p.name.toLowerCase().includes(q)) : [...products];

  const dir = order === 'desc' ? -1 : 1;
  filtered.sort((a, b) =>
    dir * (sortBy === 'price' ? a.price - b.price : a.name.localeCompare(b.name)));

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * perPage;
  return { data: filtered.slice(start, start + perPage), page: current, totalPages, totalItems };
}
