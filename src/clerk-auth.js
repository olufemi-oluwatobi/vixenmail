// Creator sign-in through Clerk. The browser sends Clerk's session token; it is checked here against
// the instance's published keys (JWKS). No Clerk secret is needed.
let cache = { at: 0, keys: null, url: '' };

/** the Frontend API host is encoded in the publishable key: pk_test_<base64 "host$"> */
export function clerkHost(pk) {
  const m = /^pk_(test|live)_(.+)$/.exec(String(pk || ''));
  if (!m) return null;
  try { return atob(m[2].replace(/-/g, '+').replace(/_/g, '/')).replace(/\$$/, '') || null; } catch { return null; }
}

const b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), (ch) => ch.charCodeAt(0));
const part = (s) => JSON.parse(new TextDecoder().decode(b64(s)));

async function keys(host) {
  const url = `https://${host}/.well-known/jwks.json`;
  if (cache.keys && cache.url === url && Date.now() - cache.at < 3600_000) return cache.keys;
  const r = await fetch(url);
  if (!r.ok) throw new Error('could not load Clerk keys');
  cache = { at: Date.now(), keys: (await r.json()).keys, url };
  return cache.keys;
}

/** returns { uid, email } or throws. origin: the address the app runs on */
export async function verifyClerkToken(token, env, origin) {
  const host = clerkHost(env.CLERK_PUBLISHABLE_KEY);
  if (!host) throw new Error('sign-in is not set up');
  const p = String(token || '').split('.');
  if (p.length !== 3) throw new Error('bad token');
  let head, body;
  try { head = part(p[0]); body = part(p[1]); } catch { throw new Error('bad token'); }
  if (head.alg !== 'RS256' || body.iss !== 'https://' + host) throw new Error('bad token');
  const jwk = (await keys(host)).find((k) => k.kid === head.kid);
  if (!jwk) throw new Error('unknown key');
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64(p[2]), new TextEncoder().encode(p[0] + '.' + p[1])))) throw new Error('bad signature');
  const t = Math.floor(Date.now() / 1000);
  if (!(body.exp > t - 10) || (body.nbf && body.nbf > t + 10)) throw new Error('token expired');
  if (body.azp && body.azp !== origin) throw new Error('token was made for another site');
  if (!body.sub) throw new Error('bad token');
  const email = String(body.email || '').trim().toLowerCase();
  return { uid: body.sub, email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null };
}
