/**
 * SOAL 03 — integrasi REST API + error handling
 * fetchJson(url, { retries = 0, ...init } = {})
 * - Panggil globalThis.fetch(url, init).
 * - Jika res.ok → return res.json().
 * - Jika status 4xx → JANGAN retry, lempar ApiError(status, message).
 * - Jika status 5xx ATAU network error (fetch reject) → retry sampai `retries` kali.
 *   Jika tetap gagal → lempar error terakhir (ApiError untuk 5xx, error asli untuk network error).
 * - message ApiError: `HTTP <status>`.
 */
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function fetchJson(url, { retries = 0, ...init } = {}) {
  throw new Error('TODO');
}
