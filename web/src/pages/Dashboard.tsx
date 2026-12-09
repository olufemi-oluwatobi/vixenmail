import { useEffect, useState } from 'react';
import { capi, left, link, Json } from '../api';
import { clerk, ask, signOut, token } from '../clerk';
import { GameArt } from '../design/GameArt';
import { kindOf } from '../kinds';
import * as u from '../ui';

export function Dashboard() {
  const [me, setMe] = useState<Json>(null); const [games, setGames] = useState<Json[]>([]); const [err, setErr] = useState('');
  const [open, setOpen] = useState<string | null>(null); const [board, setBoard] = useState<Json[]>([]); const [note, setNote] = useState(''); const [name, setName] = useState(''); const [copied, setCopied] = useState('');
  const paid = location.search.includes('paid=1');
  const [out, setOut] = useState(false);
  const load = async () => {
    const c = await clerk();
    if (!c) return setErr('Sign-in is not available right now. Try again in a minute.');
    if (!c.session) { setOut(true); if (await ask()) { setOut(false); load(); } return; }
    const r = await capi('/me'); if (!r.ok) return setErr('Could not load your account.');
    setMe(r.data); const g = await capi('/games'); if (g.ok) setGames(g.data.games);
  };
  useEffect(() => { load(); }, []);
  const show = async (id: string) => { if (open === id) return setOpen(null); setOpen(id); setBoard([]); const r = await capi(`/games/${id}/leaderboard`); if (r.ok) setBoard(r.data.players); };
  const pay = async () => { const r = await capi('/billing/checkout', {}); if (r.ok) location.href = r.data.url; else setErr('Payments are not open yet.'); };
  const copy = async (id: string) => { await navigator.clipboard?.writeText(link(id)); setCopied(id); };
  const csv = async (id: string) => { const res = await fetch(`/api/games/${id}/export.csv`, { headers: { authorization: 'Bearer ' + ((await token()) || '') } }); const a = document.createElement('a'); a.href = URL.createObjectURL(await res.blob()); a.download = 'players.csv'; a.click(); };
  const saveNote = async (id: string) => { await capi(`/games/${id}/winner-note`, { note }, 'PUT'); setNote(''); };
  const saveName = async () => { if ((await capi('/me', { name }, 'PUT')).ok) setMe({ ...me, name }); };

  return (<div style={{ ...u.page, paddingTop: 20, gap: 20 }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px' }}>
      <a href="/" style={{ font: `700 22px ${u.serif}`, color: '#FFFFFF', textDecoration: 'none' }}>Vixen<span style={{ color: u.C.pink }}>Games</span></a>
      {me && <button onClick={signOut} style={{ color: '#FFFFFF', background: u.C.s, border: 0, fontWeight: 800, fontSize: 14, borderRadius: 14, padding: '12px 16px', cursor: 'pointer' }}>Sign out</button>}
    </div>
    {err && <div style={{ ...u.err, margin: '0 20px' }}>{err}</div>}
    {out && <section style={u.section}><h2 style={u.h2}>Sign in to see your games</h2><button style={u.btnPink} onClick={() => ask().then((ok) => { if (ok) { setOut(false); load(); } })}>SIGN IN</button></section>}
    {me && <>
      <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 6 }}><h1 style={u.h1}>My games</h1>
        <p style={u.lead}>{me.active ? `Unlimited games until ${new Date(me.active_until * 1000).toLocaleDateString()}.` : me.free_left > 0 ? `${me.free_left} of 2 free games left.` : 'Your 2 free games are used.'}</p></div>
      {paid && <section style={{ ...u.section, background: '#1d3a2b' }}>Payment received. Your 30 days are active.</section>}
      {!me.name && <section style={u.section}><h2 style={u.h2}>What should fans call you?</h2><input style={u.input} placeholder="Creator name" value={name} onChange={(e) => setName(e.target.value)} /><button style={u.btnPink} onClick={saveName}>SAVE</button></section>}
      <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <a href="/games"><button style={u.btnPink}>CREATE A GAME</button></a>
        {!me.active && me.free_left === 0 && <button style={u.btnWhite} onClick={pay}>UNLIMITED GAMES · $15 / 30 DAYS</button>}
      </div>
      {games.map((g) => (<section key={g.id} style={{ ...u.section, padding: 0, overflow: 'hidden', gap: 0 }}>
        <a href={'/g/' + g.id} style={{ display: 'block', height: 120 }}><GameArt kind={kindOf(g.art)} h="120px" /></a>
        <div style={{ padding: '18px 20px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'baseline' }}><span style={{ fontWeight: 800, fontSize: 17 }}>{g.title}</span><span style={{ ...u.eyebrow, color: g.status === 'live' ? u.C.pink : u.C.mut }}>{g.status.toUpperCase()}</span></div>
          <span style={u.small}>{g.players} playing{g.status === 'live' ? ` · ${left(g.ends_at)} left` : ''}</span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}><button style={{ ...u.chip(false), height: 48 }} onClick={() => copy(g.id)}>{copied === g.id ? 'Copied' : 'Copy link'}</button><button style={{ ...u.chip(open === g.id), height: 48 }} onClick={() => show(g.id)}>Players</button></div>
          {open === g.id && <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {board.length === 0 && <span style={u.small}>No players yet. Share the link.</span>}
            {board.map((p, i) => <div key={i} style={{ background: u.C.s2, borderRadius: 16, padding: '12px 14px', display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><span style={{ fontWeight: 800 }}>{p.name}</span><span style={u.small}>{[p.platform, p.username && '@' + p.username, p.email].filter(Boolean).join(' · ')}</span></span>
              <span style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: 2 }}><span style={{ fontWeight: 800 }}>{p.correct ?? '–'}/{p.total ?? '–'}</span><span style={{ ...u.small, color: p.prizes_won ? u.C.pink : u.C.mut }}>{p.prizes_won ? 'Won' : g.status === 'closed' ? 'Missed' : 'Waiting'}</span></span></div>)}
            {board.length > 0 && <button style={{ ...u.chip(false), height: 44 }} onClick={() => csv(g.id)}>Export CSV</button>}
            <textarea rows={2} style={u.input} placeholder="Note winners see with their prize" value={note} onChange={(e) => setNote(e.target.value)} />
            <button style={{ ...u.chip(false), height: 44 }} onClick={() => saveNote(g.id)}>Save note</button>
          </div>}
        </div></section>))}
    </>}
  </div>);
}
