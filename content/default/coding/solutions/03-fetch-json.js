export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function fetchJson(url, { retries = 0, ...init } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    let res;
    try {
      res = await globalThis.fetch(url, init);
    } catch (err) {
      lastError = err; // network error → boleh retry
      continue;
    }
    if (res.ok) return res.json();
    const error = new ApiError(res.status, `HTTP ${res.status}`);
    if (res.status < 500) throw error; // 4xx = kesalahan request, retry tidak membantu
    lastError = error;
  }
  throw lastError;
}
