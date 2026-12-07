'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

// Tiny stale-while-revalidate cache for the admin panel: switching tabs renders the
// last data instantly, then refreshes in the background. Sidebar hovers preload data.
const cache = new Map(); // url -> { data, error, at, promise }
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };

export class ApiError extends Error {
  constructor(message, status, details) { super(message); this.status = status; this.details = details; }
}

export async function api(url, { method = 'GET', body } = {}) {
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  const res = await fetch(url, {
    method,
    headers: body && !isForm ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    credentials: 'same-origin',
  });
  if (res.status === 401 && !url.startsWith('/api/auth/')) {
    window.location.href = `/admin/login?next=${encodeURIComponent(window.location.pathname)}`;
    throw new ApiError('Session expired', 401);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || `Request failed (${res.status})`, res.status, data.details);
  return data;
}

function load(url) {
  const entry = cache.get(url) || {};
  if (entry.promise) return entry.promise;
  const promise = api(url)
    .then((data) => { cache.set(url, { data, error: null, at: Date.now() }); emit(); return data; })
    .catch((error) => { cache.set(url, { ...cache.get(url), error, promise: null }); emit(); throw error; });
  cache.set(url, { ...entry, promise });
  return promise;
}

export function preload(url) {
  const e = cache.get(url);
  if (!e || (!e.promise && Date.now() - (e.at || 0) > 5000)) load(url).catch(() => {});
}

export function invalidate(prefix) {
  for (const k of cache.keys()) if (k.startsWith(prefix)) { const e = cache.get(k); cache.set(k, { ...e, at: 0 }); }
  for (const k of cache.keys()) if (k.startsWith(prefix) && listeners.size) load(k).catch(() => {});
}

export function setCached(url, updater) {
  const e = cache.get(url);
  if (!e?.data) return;
  cache.set(url, { ...e, data: typeof updater === 'function' ? updater(e.data) : updater });
  emit();
}

export function useResource(url) {
  const snapshot = useSyncExternalStore(subscribe, () => (url ? cache.get(url) : undefined), () => undefined);
  useEffect(() => {
    if (!url) return;
    const e = cache.get(url);
    if (!e || !e.promise) {
      if (!e?.data || Date.now() - (e.at || 0) > 2000) load(url).catch(() => {});
    }
  }, [url]);
  const reload = useCallback(() => (url ? load(url) : Promise.resolve()), [url]);
  const mutate = useCallback((updater) => setCached(url, updater), [url]);
  return { data: snapshot?.data, error: snapshot?.data ? null : snapshot?.error, loading: !snapshot?.data && !snapshot?.error, reload, mutate };
}

// Upload with progress (XHR) for the drag-and-drop uploader.
export function uploadFile(file, kind, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const form = new FormData();
    form.append('file', file);
    form.append('kind', kind);
    xhr.open('POST', '/api/admin/upload');
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100)); };
    xhr.onload = () => {
      let data = {};
      try { data = JSON.parse(xhr.responseText); } catch { /* ignore */ }
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else reject(new ApiError(data.error || `Upload failed (${xhr.status})`, xhr.status));
    };
    xhr.onerror = () => reject(new ApiError('Network error during upload', 0));
    xhr.send(form);
  });
}

export function useUnsaved(dirty) {
  useEffect(() => {
    if (!dirty) return undefined;
    const h = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);
}

export function useDebounced(value, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
}
