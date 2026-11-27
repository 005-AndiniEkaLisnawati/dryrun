export function formatRupiah(n) {
  if (typeof n !== 'number' || !Number.isFinite(n)) throw new TypeError('Expected a finite number');
  const rounded = Math.round(n);
  const digits = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${rounded < 0 ? '-' : ''}Rp ${digits}`;
}
