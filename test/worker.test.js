import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, createSign, createHmac } from 'node:crypto';
import worker, { closeDue } from '../src/worker.js';
import { memoryD1 } from './d1.js';

const DAY = 86400, ORIGIN = 'https://x.test', HOST = 'clerk.x.test';
const pk = 'pk_test_' + Buffer.from(HOST + '$').toString('base64');
const store = new Map();
const env = { MEDIA: { put: async (k, body, o) => store.set(k, { body: await new Response(body).arrayBuffer(), httpMetadata: o.httpMetadata }), get: async (k) => store.get(k) ? { body: store.get(k).body, httpMetadata: store.get(k).httpMetadata } : null }, DB: memoryD1(['migrations/0001_init.sql', 'migrations/0002_art.sql']), CLERK_PUBLISHABLE_KEY: pk, BACHS_SECRET_KEY: 'sk', BACHS_WEBHOOKS_SECRET: 'whsec' };
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'k1' };
const b64u = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = (sub, extra = {}) => {
  const t = Math.floor(Date.now() / 1000);
  const data = b64u({ alg: 'RS256', kid: 'k1' }) + '.' + b64u({ iss: 'https://' + HOST, sub, exp: t + 60, azp: ORIGIN, email: sub + '@x.test', ...extra });
  return data + '.' + createSign('RSA-SHA256').update(data).sign(privateKey).toString('base64url');
};
// Stand-in for the network: Clerk's JWKS and Bachs' checkout API.
let lastCheckout = null;
globalThis.fetch = async (u, init) => {
  if (String(u) === `https://${HOST}/.well-known/jwks.json`) return new Response(JSON.stringify({ keys: [jwk] }));
  if (String(u).endsWith('/v1/checkout-sessions')) { lastCheckout = JSON.parse(init.body); return new Response(JSON.stringify({ checkout_id: 'chk_1', checkout_url: 'https://pay.test/chk_1' })); }
  throw new Error('unexpected fetch ' + u);
};
const call = (method, path, body, headers = {}) => worker.fetch(new Request(ORIGIN + path, { method, body: body ? JSON.stringify(body) : undefined, headers: { 'content-type': 'application/json', ...headers } }), env);
const A = { authorization: 'Bearer ' + token('user_a') };
const t0 = () => Math.floor(Date.now() / 1000);
const draft = (ends = t0() + DAY) => ({
  title: 'Guess the hoodie', ends_at: ends, winner_note: 'You nailed it',
  questions: [{ kind: 'pick', prompt: 'What colour?', options: ['Pink', 'Blue'], answer: 'Pink' }, { kind: 'number', prompt: 'How many buttons?', answer: '3' }],
  prizes: [{ title: 'Signed photo', rule: 'all', description: 'SECRET-DESC', code: 'SECRET-CODE', link: 'https://x.test/secret' }, { title: 'Bonus clip', question_index: 0 }],
});
const mkLive = async (ends) => { const d = await (await call('POST', '/api/games', draft(), A)).json(); await env.DB.prepare("UPDATE games SET status='live', ends_at=? WHERE id=?").bind(ends, d.id).run(); return d.id; };
const join = async (gid, name = 'Ada') => { const qs = (await env.DB.prepare('SELECT id FROM questions WHERE game_id=?').bind(gid).all()).results; return (await call('POST', `/api/g/${gid}/guess`, { name, picks: Object.fromEntries(qs.map((q) => [q.id, 'x'])) })).headers.get('set-cookie').split(';')[0]; };
const bachsHook = (body, secret = 'whsec') => { const raw = JSON.stringify(body), t = t0(); return worker.fetch(new Request(ORIGIN + '/api/webhooks/payments', { method: 'POST', body: raw, headers: { 'x-bachs-signature-v2': `t=${t},v1=${createHmac('sha256', secret).update(`${t}.${raw}`).digest('hex')}` } }), env); };

test('creator routes need a valid Clerk token', async () => {
  assert.equal((await call('GET', '/api/games')).status, 401);
  assert.equal((await call('GET', '/api/games', null, { authorization: 'Bearer ' + token('user_a', { azp: 'https://evil.test' }) })).status, 401);
  assert.equal((await call('GET', '/api/games', null, { authorization: 'Bearer ' + token('user_a', { exp: 1 }) })).status, 401);
  assert.equal((await call('GET', '/api/games', null, { authorization: 'Bearer ' + token('user_a').slice(0, -4) + 'AAAA' })).status, 401);
  assert.equal((await call('GET', '/api/games', null, A)).status, 200);
});

test('2 free publishes, the third returns 402', async () => {
  for (let i = 0; i < 2; i++) { const d = await (await call('POST', '/api/games', draft(), A)).json(); assert.equal((await call('POST', `/api/games/${d.id}/publish`, null, A)).status, 200); }
  const d = await (await call('POST', '/api/games', draft(), A)).json();
  const r = await call('POST', `/api/games/${d.id}/publish`, null, A);
  assert.equal(r.status, 402);
  assert.equal((await (await call('GET', '/api/me', null, A)).json()).free_left, 0);
});

test('checkout goes to Bachs; only a signed webhook credits, once', async () => {
  const co = await (await call('POST', '/api/billing/checkout', null, A)).json();
  assert.equal(co.url, 'https://pay.test/chk_1');
  const cid = lastCheckout.metadata.creator_id;
  const ev = { type: 'checkout.completed', data: { checkout_id: 'chk_1', metadata: { creator_id: cid } } };
  assert.equal((await bachsHook(ev, 'wrong')).status, 401);
  assert.equal((await (await call('GET', '/api/me', null, A)).json()).active, false);
  await bachsHook(ev); await bachsHook(ev);
  const me = await (await call('GET', '/api/me', null, A)).json();
  assert.equal(me.active, true);
  assert.ok(me.active_until - t0() <= 30 * DAY + 5 && me.active_until - t0() > 29 * DAY);
});

test('fan plays once and sees the result at once; a right answer opens the prize; wrong sees nothing', async () => {
  const gid = await mkLive(t0() + 100);
  const fan = JSON.stringify(await (await call('GET', `/api/g/${gid}`)).json());
  assert.ok(!fan.includes('"answer"') && !fan.includes('SECRET'));
  const [q1, q2] = (await env.DB.prepare('SELECT id FROM questions WHERE game_id=? ORDER BY position').bind(gid).all()).results.map((r) => r.id);
  assert.equal((await call('POST', `/api/g/${gid}/guess`, { name: 'Ada', picks: { [q1]: 'pink' } })).status, 422, 'every question needs an answer');
  const ra = await call('POST', `/api/g/${gid}/guess`, { name: 'Ada', picks: { [q1]: 'pink', [q2]: '3' } });
  assert.deepEqual(await ra.json(), { correct: 2, total: 2 });
  const ada = ra.headers.get('set-cookie').split(';')[0];
  assert.equal((await call('POST', `/api/g/${gid}/guess`, { name: 'Ada', picks: { [q1]: 'blue', [q2]: '1' } }, { cookie: ada })).status, 409, 'one play each');
  const anon = await call('POST', `/api/g/${gid}/guess`, { picks: { [q1]: 'Pink', [q2]: '3' } });
  const anonC = anon.headers.get('set-cookie').split(';')[0];
  const locked = await (await call('GET', `/api/g/${gid}/prizes`, null, { cookie: anonC })).json();
  assert.equal(locked.won, true); assert.equal(locked.needs_name, true); assert.equal(locked.prizes.length, 0, 'prize waits for a name');
  await call('POST', `/api/g/${gid}/name`, { name: 'Cy' }, { cookie: anonC });
  assert.equal((await (await call('GET', `/api/g/${gid}/prizes`, null, { cookie: anonC })).json()).prizes.length, 2);
  const wa = await (await call('GET', `/api/g/${gid}/prizes`, null, { cookie: ada })).json();
  assert.equal(wa.won, true); assert.equal(wa.game.note, 'You nailed it');
  assert.deepEqual(wa.prizes.map((p) => p.title).sort(), ['Bonus clip', 'Signed photo']);
  const rb = await call('POST', `/api/g/${gid}/guess`, { name: 'Bo', picks: { [q1]: 'Blue', [q2]: '9' } });
  const bo = rb.headers.get('set-cookie').split(';')[0];
  const wb = await (await call('GET', `/api/g/${gid}/prizes`, null, { cookie: bo })).json();
  assert.equal(wb.won, false); assert.equal(wb.prizes.length, 0); assert.equal(wb.game.note, null);
  const board = await (await call('GET', `/api/games/${gid}/leaderboard`, null, A)).json();
  assert.deepEqual(board.players.map((p) => [p.name, p.correct, p.prizes_won]), [['Ada', 2, 2], ['Cy', 2, 2], ['Bo', 0, 0]]);
  await env.DB.prepare('UPDATE games SET ends_at=? WHERE id=?').bind(t0() - 1, gid).run();
  assert.equal((await call('POST', `/api/g/${gid}/guess`, { name: 'Cy', picks: { [q1]: 'Pink', [q2]: '3' } })).status, 409, 'timer over: no more plays');
  assert.ok((await closeDue(env)) >= 1);
});

test('another creator cannot see your players; CSV neutralises formulas', async () => {
  const gid = await mkLive(t0() + 100);
  await join(gid, '=HYPERLINK("x")');
  const B = { authorization: 'Bearer ' + token('user_b') };
  assert.equal((await call('GET', `/api/games/${gid}/leaderboard`, null, B)).status, 404);
  const csv = await (await call('GET', `/api/games/${gid}/export.csv`, null, A)).text();
  assert.ok(csv.includes(`"'=HYPERLINK`));
  const more = await (await call('GET', `/api/g/${gid}/more`)).json();
  assert.ok(more.creator.length >= 1);
});

test('uploads: creators only, images and videos only; served back; live list', async () => {
  const up = (type, headers = A) => worker.fetch(new Request(ORIGIN + '/api/uploads', { method: 'POST', body: 'abc', headers: { 'content-type': type, 'content-length': '3', ...headers } }), env);
  assert.equal((await up('image/png', {})).status, 401);
  assert.equal((await up('text/html')).status, 415);
  const r = await (await up('image/png')).json();
  assert.match(r.url, /^\/media\/m\//);
  const got = await worker.fetch(new Request(ORIGIN + r.url), env);
  assert.equal(got.headers.get('content-type'), 'image/png');
  const d = await (await call('POST', '/api/games', { ...draft(), cover_url: r.url, prizes: [{ title: 'P', rule: 'all', image_url: r.url }] }, A)).json();
  const row = await env.DB.prepare('SELECT cover_url FROM games WHERE id=?').bind(d.id).first();
  assert.equal(row.cover_url, r.url);
  assert.ok(Array.isArray((await (await call('GET', '/api/live')).json()).games));
});
