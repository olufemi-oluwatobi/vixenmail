import { token } from './clerk';
export type Json = any;
export async function api(path: string, body?: Json, method?: string, auth = false): Promise<{ ok: boolean; status: number; data: Json }> {
  const h: Record<string, string> = { 'content-type': 'application/json' };
  if (auth) { const t = await token(); if (t) h.authorization = 'Bearer ' + t; }
  const res = await fetch('/api' + path, { method: method || (body !== undefined ? 'POST' : 'GET'), headers: h, body: body !== undefined ? JSON.stringify(body) : undefined });
  let data: Json = null; try { data = await res.json(); } catch { /* not JSON */ }
  return { ok: res.ok, status: res.status, data };
}
/** creator API call: sends the Clerk session token */
export const capi = (path: string, body?: Json, method?: string) => api(path, body, method, true);
export const left = (ends: number) => { const s = Math.max(0, ends - Math.floor(Date.now() / 1000)); const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60); return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`; };
export const link = (id: string) => `${location.origin}/#/g/${id}`;
