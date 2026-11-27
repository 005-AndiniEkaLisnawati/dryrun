/**
 * SOAL 04 — validasi form registrasi
 * validateRegister({ name, email, password, confirmPassword }) → object errors.
 * Kembalikan {} jika semua valid. Pesan error HARUS persis seperti ini:
 * - name: kosong (setelah trim) → 'Name is required'
 * - email: kosong → 'Email is required'; format salah → 'Invalid email'
 *     (format valid: ada teks@teks.teks, tanpa spasi)
 * - password: < 8 karakter → 'Password must be at least 8 characters'
 *     jika >= 8 tapi tidak ada huruf besar ATAU tidak ada angka → 'Password must contain an uppercase letter and a number'
 * - confirmPassword: tidak sama dengan password → 'Passwords do not match'
 */
export function validateRegister(values) {
  throw new Error('TODO');
}
