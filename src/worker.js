import { provider } from './payments.js';
import { verifyClerkToken, clerkHost } from './clerk-auth.js';
import { publishGate, extendPlan, scorePicks, prizeWon, validateDraft, PLAN_PRICE_CENTS } from './engine.js';

const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });
const err = (status, code, extra = {}) => json({ error: code, ...extra }, status);
const now = () => Math.floor(Date.now() / 1000);
const id = () => crypto.randomUUID();
const str = (v, max) => (v == null || v === '' ? null : String(v).slice(0, max));
const ARTS = ['card', 'number', 'hunt', 'color', 'draw', 'lie', 'about', 'pong', 'outfit'];
const httpUrl = (v) => { const s = str(v, 1000); if (!s) return null; if (/^\/media\/m\/[0-9a-f-]{36}$/.test(s)) return s; try { const u = new URL(s); return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null; } catch { return null; } };

async function sha256(text) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const cookie = (req, name) => (req.headers.get('cookie') || '').split(';').map((c) => c.trim()).find((c) => c.startsWith(name + '='))?.slice(name.length + 1) || null;

/** Creator from the Clerk session token (Authorization: Bearer). Creates the creator row on first sight. */
async function creatorOf(req, env) {
  const tok = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!tok) return null;
  let who;
  try { who = await verifyClerkToken(tok, env, new URL(req.url).origin); } catch { return null; }
  let c = await env.DB.prepare('SELECT * FROM creators WHERE clerk_uid = ?').bind(who.uid).first();
  if (!c) {
    await env.DB.prepare('INSERT OR IGNORE INTO creators (id, clerk_uid, email, created_at) VALUES (?, ?, ?, ?)').bind(id(), who.uid, who.email, now()).run();
    c = await env.DB.prepare('SELECT * FROM creators WHERE clerk_uid = ?').bind(who.uid).first();
  }
  return c;
}
const gameOwned = (env, gameId, creatorId) => env.DB.prepare('SELECT * FROM games WHERE id = ? AND creator_id = ?').bind(gameId, creatorId).first();
async function playerFrom(req, env, gameId) {
  const tok = cookie(req, 'play_token');
  if (!tok) return null;
  return env.DB.prepare('SELECT * FROM players WHERE game_id = ? AND token_hash = ?').bind(gameId, await sha256(tok)).first();
}
const all = async (env, sql, ...b) => (await env.DB.prepare(sql).bind(...b).all()).results;
const publishedCount = (env, cid) => env.DB.prepare("SELECT COUNT(*) AS n FROM games WHERE creator_id = ? AND status != 'draft'").bind(cid).first();

const attr = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const HOOKS = { spin: 'Spin the bottle. Wherever it lands, I’m yours.', match: 'Find the pairs. Every match uncovers more of me.', spot: 'I changed 5 things. Can you find them?' };

/** The game page, with link-preview tags so a pasted link shows the share card on Reddit, X, Discord and iMessage. */
async function playPage(env, url, slug) {
  const page = await (await env.ASSETS.fetch(new Request(new URL('/play', url)))).text();
  let meta = '';
  const g = await env.ASSETS.fetch(new Request(new URL(`/games/${slug}.json`, url)));
  if (g.ok) {
    try {
      const c = await g.json(), abs = (u) => new URL(u, url.origin).href;
      let img = c.share?.image;
      if (!img) { const card = `/games/share/${slug}-og.png`; img = (await env.ASSETS.fetch(new Request(new URL(card, url)))).ok ? card : (c.cover || c.creator?.avatar); }
      const title = `${c.title} · ${c.creator?.name || 'VixenGames'}`, desc = c.share?.text || c.tagline || HOOKS[c.game] || 'Play my game.';
      const big = !!(c.share?.image || img?.includes('/share/'));
      meta = [['og:type', 'website'], ['og:site_name', 'VixenGames'], ['og:title', title], ['og:description', desc], ['og:url', `${url.origin}/play/${slug}`], ['og:image', abs(img)],
        ...(big ? [['og:image:width', '1200'], ['og:image:height', '630']] : [])].map(([k, v]) => `<meta property="${k}" content="${attr(v)}">`).join('')
        + [['twitter:card', big ? 'summary_large_image' : 'summary'], ['twitter:title', title], ['twitter:description', desc], ['twitter:image', abs(img)]].map(([k, v]) => `<meta name="${k}" content="${attr(v)}">`).join('')
        + `<meta name="description" content="${attr(desc)}">`;
      meta += `<title>${attr(title)}</title>`;
    } catch {}
  }
  const html = meta ? page.replace(/<title>[^<]*<\/title>/, '').replace('<head>', '<head>' + meta) : page;
  return new Response(html, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}

/** Close games whose timer ran out: no more plays. Players were scored when they played. */
export async function closeDue(env, t = now()) {
  const r = await env.DB.prepare("UPDATE games SET status = 'closed' WHERE status = 'live' AND ends_at <= ?").bind(t).run();
  return r.meta.changes;
}

/** Credit 30 days once per payment reference. */
async function credit(env, ev) {
  if (ev.kind !== 'paid' || !ev.creator_id || !ev.provider_ref) return;
  const c = await env.DB.prepare('SELECT * FROM creators WHERE id = ?').bind(ev.creator_id).first();
  if (!c) return;
  const r = await env.DB.prepare('INSERT OR IGNORE INTO billing_events (provider_ref, creator_id, amount_cents, created_at) VALUES (?, ?, ?, ?)').bind(ev.provider_ref, c.id, PLAN_PRICE_CENTS, now()).run();
  if (r.meta.changes === 1) await env.DB.prepare('UPDATE creators SET active_until = ? WHERE id = ?').bind(extendPlan(c.active_until, now()), c.id).run();
}

async function handle(req, env) {
  const url = new URL(req.url), path = url.pathname, m = req.method;
  let mt;

  // Creator games: one engine page, the game comes from /games/<slug>.json
  if (m === 'GET' && /^\/play\/[\w-]+\/?$/.test(path)) return playPage(env, url, path.split('/')[2]);

  // Uploaded photos and videos. Keys are random, so a file is only reachable by whoever was given its address.
  if ((mt = path.match(/^\/media\/(m\/[0-9a-f-]{36})$/)) && m === 'GET') {
    const obj = await env.MEDIA.get(mt[1]);
    if (!obj) return new Response('not found', { status: 404 });
    return new Response(obj.body, { headers: { 'content-type': obj.httpMetadata?.contentType || 'application/octet-stream', 'cache-control': 'private, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
  }

  // Creator profile: name and their published games.
  if ((mt = path.match(/^\/api\/c\/([^/]+)$/)) && m === 'GET') {
    const c = await env.DB.prepare('SELECT id, name FROM creators WHERE id = ?').bind(mt[1]).first();
    if (!c) return err(404, 'not_found');
    const games = await all(env, `SELECT g.id, g.title, g.art, g.cover_url, g.status, g.ends_at, (SELECT COUNT(*) FROM players p WHERE p.game_id = g.id) AS players
      FROM games g WHERE g.creator_id = ? AND g.status IN ('live','closed') ORDER BY (g.status = 'live') DESC, g.published_at DESC LIMIT 30`, c.id);
    return json({ id: c.id, name: c.name || 'Creator', games });
  }

  // Live games for the home page.
  if (m === 'GET' && path === '/api/live') {
    return json({ games: await all(env, `SELECT g.id, g.title, g.art, g.cover_url, g.ends_at, g.creator_id, c.name AS creator_name, (SELECT COUNT(*) FROM players p WHERE p.game_id = g.id) AS players
      FROM games g JOIN creators c ON c.id = g.creator_id WHERE g.status = 'live' AND g.ends_at > ? ORDER BY players DESC, g.published_at DESC LIMIT 8`, now()) });
  }

  if (m === 'GET' && path === '/api/config') {
    const host = clerkHost(env.CLERK_PUBLISHABLE_KEY);
    return json({ clerk: host ? { publishableKey: env.CLERK_PUBLISHABLE_KEY, frontendApi: host } : null });
  }

  // Only the signed Bachs webhook credits a plan.
  if (m === 'POST' && path === '/api/webhooks/payments') {
    const pv = provider(env);
    if (!pv) return err(503, 'payments_off');
    await credit(env, await pv.event(env, req, await req.text()));
    return json({ ok: true });
  }

  // ---- fan ----
  if ((mt = path.match(/^\/api\/g\/([^/]+)$/)) && m === 'GET') {
    const g = await env.DB.prepare("SELECT g.id, g.title, g.status, g.ends_at, g.cover_url, g.blurb, g.art, g.creator_id, c.name AS creator_name FROM games g JOIN creators c ON c.id = g.creator_id WHERE g.id = ? AND g.status IN ('live','closed')").bind(mt[1]).first();
    if (!g) return err(404, 'not_found');
    const qs = await all(env, 'SELECT id, kind, prompt, options_json FROM questions WHERE game_id = ? ORDER BY position', g.id);
    const teasers = await all(env, 'SELECT title, image_url FROM prizes WHERE game_id = ?', g.id);
    const count = await env.DB.prepare('SELECT COUNT(*) AS n FROM players WHERE game_id = ?').bind(g.id).first();
    // Answers, prize contents and other players are never sent to fans.
    return json({
      id: g.id, title: g.title, status: g.status, ends_at: g.ends_at, cover_url: g.cover_url, blurb: g.blurb, art: g.art || 'card',
      creator_name: g.creator_name || 'Your creator', creator_id: g.creator_id, players: count.n, joined: !!(await playerFrom(req, env, g.id)),
      questions: qs.map((q) => ({ id: q.id, kind: q.kind, prompt: q.prompt, options: q.options_json ? JSON.parse(q.options_json) : null })),
      prize_teasers: teasers,
    });
  }

  // A fan plays once: name and answers together. Scored on the spot; a right answer opens the prize immediately.
  if ((mt = path.match(/^\/api\/g\/([^/]+)\/guess$/)) && m === 'POST') {
    const g = await env.DB.prepare("SELECT id, ends_at FROM games WHERE id = ? AND status = 'live'").bind(mt[1]).first();
    if (!g || now() >= g.ends_at) return err(409, 'closed');
    if (await playerFrom(req, env, g.id)) return err(409, 'already_played');
    const b = await req.json().catch(() => ({}));
    const name = str(String(b.name || '').trim(), 60) || '';
    const qs = await all(env, 'SELECT id, answer FROM questions WHERE game_id = ? ORDER BY position', g.id);
    const picks = b.picks || {};
    if (qs.some((q) => !String(picks[q.id] ?? '').trim())) return err(422, 'answer_every_question');
    const result = scorePicks(qs, picks);
    const pid = id(), tok = id() + id();
    const stmts = [env.DB.prepare('INSERT INTO players (id, game_id, name, platform, username, email, token_hash, correct, total, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)')
      .bind(pid, g.id, name, str(b.platform, 30), str(b.username, 60), str(b.email, 200), await sha256(tok), result.correct, result.total, now())];
    for (const q of qs) stmts.push(env.DB.prepare('INSERT INTO picks (player_id, question_id, value) VALUES (?,?,?)').bind(pid, q.id, String(picks[q.id]).slice(0, 300)));
    for (const pr of await all(env, 'SELECT * FROM prizes WHERE game_id = ?', g.id)) {
      if (prizeWon({ questionId: pr.question_id, rule: pr.rule, minCorrect: pr.min_correct }, result)) stmts.push(env.DB.prepare('INSERT INTO prize_grants (player_id, prize_id) VALUES (?, ?)').bind(pid, pr.id));
    }
    await env.DB.batch(stmts);
    return json({ correct: result.correct, total: result.total }, 201, { 'set-cookie': `play_token=${tok}; Path=/api/g/${g.id}; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000` });
  }

  // Winners add their name to open the prize, so the creator knows who won.
  if ((mt = path.match(/^\/api\/g\/([^/]+)\/name$/)) && m === 'POST') {
    const p = await playerFrom(req, env, mt[1]);
    if (!p) return err(401, 'play_first');
    const b = await req.json().catch(() => ({}));
    const name = str(String(b.name || '').trim(), 60);
    if (!name) return err(422, 'name_required');
    await env.DB.prepare('UPDATE players SET name = ?, platform = ?, username = ? WHERE id = ?').bind(name, str(b.platform, 30), str(b.username, 60), p.id).run();
    return json({ ok: true });
  }

  // Prize wall: winners see only their own prizes; the creator sees every grant.
  if ((mt = path.match(/^\/api\/g\/([^/]+)\/prizes$/)) && m === 'GET') {
    const g = await env.DB.prepare('SELECT id, title, winner_note, status FROM games WHERE id = ?').bind(mt[1]).first();
    if (!g) return err(404, 'not_found');
    const c = await creatorOf(req, env);
    const isCreator = !!(c && (await gameOwned(env, g.id, c.id)));
    const p = await playerFrom(req, env, g.id);
    if (!isCreator && !p) return err(401, 'play_first');
    const rows = await all(env, `SELECT DISTINCT pr.id, pr.title, pr.image_url, pr.description, pr.link, pr.code FROM prize_grants gr JOIN prizes pr ON pr.id = gr.prize_id
      WHERE pr.game_id = ? AND (? = 1 OR gr.player_id = ?)`, g.id, isCreator ? 1 : 0, p?.id ?? '');
    const won = !isCreator && rows.length > 0;
    const needsName = won && !p.name;
    const picks = p ? (await all(env, 'SELECT q.prompt, k.value FROM picks k JOIN questions q ON q.id = k.question_id WHERE k.player_id = ? ORDER BY q.position', p.id)) : [];
    const teaser = needsName ? (await all(env, 'SELECT title, image_url FROM prizes WHERE game_id = ? LIMIT 1', g.id))[0] : null;
    return json({ game: { id: g.id, title: g.title, note: (won && !needsName) || isCreator ? g.winner_note : null }, won, needs_name: needsName,
      correct: p?.correct ?? null, total: p?.total ?? null, picks, teaser, prizes: needsName ? [] : rows });
  }

  // After the game: the creator's other live games, then others.
  if ((mt = path.match(/^\/api\/g\/([^/]+)\/more$/)) && m === 'GET') {
    const g = await env.DB.prepare('SELECT creator_id FROM games WHERE id = ?').bind(mt[1]).first();
    if (!g) return err(404, 'not_found');
    const base = "SELECT id, title, ends_at, art FROM games WHERE status = 'live' AND id != ? AND ends_at > ?";
    return json({
      creator: await all(env, base + ' AND creator_id = ? ORDER BY ends_at LIMIT 6', mt[1], now(), g.creator_id),
      recommended: await all(env, base + ' AND creator_id != ? ORDER BY published_at DESC LIMIT 6', mt[1], now(), g.creator_id),
    });
  }

  // ---- creator (Clerk) ----
  if (!path.startsWith('/api/')) return err(404, 'not_found');
  const c = await creatorOf(req, env);
  if (!c) return err(401, 'unauthorized');

  if (m === 'GET' && path === '/api/me') {
    const n = await publishedCount(env, c.id);
    const gate = publishGate({ activeUntil: c.active_until, nonDraftGames: n.n }, now());
    return json({ name: c.name, email: c.email, active: !!(c.active_until && c.active_until > now()), active_until: c.active_until, free_left: gate.freeLeft });
  }
  if (m === 'PUT' && path === '/api/me') {
    const b = await req.json().catch(() => ({}));
    const name = str(String(b.name || '').trim(), 40);
    if (!name) return err(422, 'name_required');
    await env.DB.prepare('UPDATE creators SET name = ? WHERE id = ?').bind(name, c.id).run();
    return json({ ok: true });
  }

  if (m === 'POST' && path === '/api/uploads') {
    const type = (req.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!/^(image\/(jpeg|png|webp|gif|heic|heif|avif)|video\/(mp4|quicktime|webm))$/.test(type)) return err(415, 'images or videos only');
    const size = Number(req.headers.get('content-length') || 0);
    if (!size || size > 90 * 1024 * 1024) return err(413, 'file too large (90 MB max)');
    const key = 'm/' + id();
    await env.MEDIA.put(key, req.body, { httpMetadata: { contentType: type }, customMetadata: { creator: c.id } });
    return json({ url: '/media/' + key }, 201);
  }

  if (m === 'GET' && path === '/api/games') {
    return json({ games: await all(env, `SELECT g.id, g.title, g.status, g.ends_at, g.art, (SELECT COUNT(*) FROM players p WHERE p.game_id = g.id) AS players
      FROM games g WHERE g.creator_id = ? ORDER BY g.created_at DESC`, c.id) });
  }

  if (m === 'POST' && path === '/api/games') {
    const b = await req.json().catch(() => ({}));
    const problems = validateDraft({ title: b.title, endsAt: b.ends_at, questions: b.questions, prizes: b.prizes }, now());
    if (problems.length) return err(422, 'invalid', { problems });
    const gid = id(), qIds = [];
    const stmts = [env.DB.prepare('INSERT INTO games (id, creator_id, title, status, ends_at, cover_url, blurb, winner_note, art, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)')
      .bind(gid, c.id, b.title.trim(), 'draft', b.ends_at, httpUrl(b.cover_url), str(b.blurb, 300), str(b.winner_note, 500), ARTS.includes(b.art) ? b.art : 'card', now())];
    b.questions.forEach((q, i) => {
      const qid = id(); qIds.push(qid);
      const opts = q.kind === 'pick' && Array.isArray(q.options) ? q.options.map((o) => String(o).slice(0, 80)).slice(0, 12) : null;
      stmts.push(env.DB.prepare('INSERT INTO questions (id, game_id, position, kind, prompt, options_json, answer) VALUES (?,?,?,?,?,?,?)')
        .bind(qid, gid, i, q.kind, String(q.prompt).slice(0, 300), opts ? JSON.stringify(opts) : null, String(q.answer).slice(0, 300)));
    });
    for (const p of b.prizes || []) {
      const qid = Number.isInteger(p.question_index) ? qIds[p.question_index] ?? null : null;
      stmts.push(env.DB.prepare('INSERT INTO prizes (id, game_id, question_id, rule, min_correct, title, image_url, description, link, code) VALUES (?,?,?,?,?,?,?,?,?,?)')
        .bind(id(), gid, qid, p.rule === 'min' ? 'min' : 'all', p.rule === 'min' ? Math.max(1, Number(p.min) | 0) : null,
          String(p.title).slice(0, 120), httpUrl(p.image_url), str(p.description, 1000), httpUrl(p.link), str(p.code, 200)));
    }
    await env.DB.batch(stmts);
    return json({ id: gid, status: 'draft' }, 201);
  }

  if ((mt = path.match(/^\/api\/games\/([^/]+)\/publish$/)) && m === 'POST') {
    const g = await gameOwned(env, mt[1], c.id);
    if (!g) return err(404, 'not_found');
    if (g.status !== 'draft') return err(409, 'not_draft');
    if (g.ends_at <= now()) return err(422, 'ends_at must be in the future');
    const n = await publishedCount(env, c.id);
    const gate = publishGate({ activeUntil: c.active_until, nonDraftGames: n.n }, now());
    if (!gate.ok) return err(402, 'plan_required', { price_cents: PLAN_PRICE_CENTS });
    await env.DB.prepare("UPDATE games SET status = 'live', published_at = ? WHERE id = ? AND status = 'draft'").bind(now(), g.id).run();
    return json({ id: g.id, status: 'live' });
  }

  if ((mt = path.match(/^\/api\/games\/([^/]+)\/leaderboard$/)) && m === 'GET') {
    if (!(await gameOwned(env, mt[1], c.id))) return err(404, 'not_found');
    return json({ players: await all(env, `SELECT p.name, p.platform, p.username, p.email, p.correct, p.total,
      (SELECT COUNT(*) FROM prize_grants g WHERE g.player_id = p.id) AS prizes_won FROM players p WHERE p.game_id = ? ORDER BY p.correct DESC, p.created_at`, mt[1]) });
  }

  if ((mt = path.match(/^\/api\/games\/([^/]+)\/export\.csv$/)) && m === 'GET') {
    if (!(await gameOwned(env, mt[1], c.id))) return err(404, 'not_found');
    const rows = await all(env, `SELECT p.name, p.platform, p.username, p.email, p.correct, p.total, (SELECT COUNT(*) FROM prize_grants g WHERE g.player_id = p.id) AS prizes_won
      FROM players p WHERE p.game_id = ? ORDER BY p.correct DESC, p.created_at`, mt[1]);
    // quoted, with spreadsheet formulas neutralised
    const q = (v) => { let t = String(v ?? ''); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; };
    const body = ['name,platform,username,email,correct,total,prizes_won', ...rows.map((r) => [r.name, r.platform, r.username, r.email, r.correct, r.total, r.prizes_won].map(q).join(','))].join('\n');
    return new Response(body, { headers: { 'content-type': 'text/csv', 'content-disposition': 'attachment; filename="players.csv"' } });
  }

  if ((mt = path.match(/^\/api\/games\/([^/]+)\/winner-note$/)) && m === 'PUT') {
    if (!(await gameOwned(env, mt[1], c.id))) return err(404, 'not_found');
    const b = await req.json().catch(() => ({}));
    await env.DB.prepare('UPDATE games SET winner_note = ? WHERE id = ?').bind(str(b.note, 500), mt[1]).run();
    return json({ ok: true });
  }

  if (m === 'POST' && path === '/api/billing/checkout') {
    const pv = provider(env);
    if (!pv) return err(503, 'payments_off');
    const r = await pv.checkout(env, { id: id(), creator_id: c.id, email: c.email, amount_cents: PLAN_PRICE_CENTS, title: 'VixenGames 30 days',
      success_url: `${url.origin}/dashboard?paid=1`, cancel_url: `${url.origin}/dashboard` });
    return json({ url: r.url });
  }

  return err(404, 'not_found');
}

export default {
  async fetch(req, env) {
    try { return await handle(req, env); }
    catch (e) { console.log('error', new URL(req.url).pathname, e?.message); return err(e?.status || 500, e?.code || 'server_error'); }
  },
  async scheduled(_event, env, ctx) { ctx.waitUntil(closeDue(env)); },
};
