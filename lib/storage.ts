'use client';

import { useCallback, useSyncExternalStore } from 'react';

/** State yang disimpan di localStorage, aman untuk SSR & sinkron antar komponen/tab. */
const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: unknown }>();
const fallbacks = new Map<string, unknown>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener('storage', cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', cb);
  };
}

function readKey<T>(key: string, fallback: T): T {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    /* storage diblokir */
  }
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value: T = fallback;
  if (raw !== null) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      value = fallback;
    }
  }
  cache.set(key, { raw, value });
  return value;
}

export function writeKey<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* penuh / diblokir */
  }
  listeners.forEach(l => l());
}

export function useStored<T>(key: string, fallback: T): [T, (next: T | ((prev: T) => T)) => void] {
  if (!fallbacks.has(key)) fallbacks.set(key, fallback);
  const stableFallback = fallbacks.get(key) as T;
  const value = useSyncExternalStore(
    subscribe,
    () => readKey(key, stableFallback),
    () => stableFallback,
  );
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = readKey(key, stableFallback);
      const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
      writeKey(key, resolved);
    },
    [key, stableFallback],
  );
  return [value, set];
}

/* ---------------- Sesi custom ---------------- */

export interface SavedSession {
  id: string;
  position: string;
  qualifications: string;
  markdown: string;
  source: 'upload' | 'paste' | 'generate';
  createdAt: string;
}

export const SESSIONS_KEY = 'dryrun.sessions';
export const EMPTY_SESSIONS: SavedSession[] = [];

export function useSessions() {
  return useStored<SavedSession[]>(SESSIONS_KEY, EMPTY_SESSIONS);
}
