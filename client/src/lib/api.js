/**
 * Tiny fetch wrapper. Reads token from localStorage, throws on non-2xx with the server's
 * { error: { message, code } } shape preserved.
 */

const BASE = '/api';
const TOKEN_KEY = 'pm_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(t) {
  if (t) localStorage.setItem(TOKEN_KEY, t);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(method, path, body, opts = {}) {
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  let payload = null;
  const txt = await res.text();
  if (txt) {
    try { payload = JSON.parse(txt); } catch { payload = { raw: txt }; }
  }
  if (!res.ok) {
    const message = payload?.error?.message || `שגיאה ${res.status}`;
    const err = new Error(message);
    err.code = payload?.error?.code;
    err.status = res.status;
    throw err;
  }
  return payload;
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  patch: (path, body) => request('PATCH', path, body),
  delete: (path) => request('DELETE', path),
};
