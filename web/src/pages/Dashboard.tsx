import { useEffect, useState } from 'react';
import { capi, left, link, Json } from '../api';
import { token, signOut } from '../clerk';
export function Dashboard() {
  const [games, setGames] = useState<Json[]>([]); const [bill, setBill] = useState<Json>(null); const [open, setOpen] = useState<string | null>(null); const [board, setBoard] = useState<Json[]>([]); const [note, setNote] = useState('');
  const paid = location.hash.includes('paid=1'); const fresh = location.hash.match(/new=([\w-]+)/)?.[1];
  const [name, setName] = useState('');
  useEffect(() => { capi('/me').then((r) => { if (r.status === 401) { location.hash = '/'; return; } if (r.ok) setBill(r.data); }); capi('/games').then((r) => r.ok && setGames(r.data.games)); }, []);
  const saveName = async () => { const r = await capi('/me', { name }, 'PUT'); if (r.ok) setBill({ ...bill, name }); };
  const show = async (id: string) => { setOpen(id); const r = await capi(`/games/${id}/leaderboard`); if (r.ok) setBoard(r.data.players); };
  const pay = async () => { const r = await capi('/billing/checkout', {}); if (r.ok) location.href = r.data.url; };
  const copy = (id: string) => navigator.clipboard?.writeText(link(id));
  const csv = async (id: string) => { const res = await fetch(`/api/games/${id}/export.csv`, { headers: { authorization: 'Bearer ' + ((await token()) || '') } }); const b = await res.blob(); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'players.csv'; a.click(); };
  const saveNote = async (id: string) => { await capi(`/games/${id}/winner-note`, { note }, 'PUT'); setNote(''); };
  return (<div className="wrap">
    <div className="pad row" style={{ justifyContent: 'space-between', paddingTop: 20 }}><h1 style={{ fontSize: 28 }}>My games</h1><div className="row"><a href="#/create" className="tag" style={{ background: 'var(--pink)', padding: '10px 14px' }}>+ NEW</a><button className="tag" style={{ border: 0, padding: '10px 14px', background: 'var(--s2)', color: '#fff' }} onClick={signOut}>SIGN OUT</button></div></div>
    {bill && !bill.name && <div className="card"><b>What should fans call you?</b><input placeholder="Creator name" value={name} onChange={(e) => setName(e.target.value)} /><button className="btn pink" onClick={saveName}>SAVE</button></div>}
    {paid && <div className="card" style={{ background: '#1d3a2b' }}>Payment received. Your 30 days are active.</div>}
    {fresh && <div className="card"><b>Your game is live.</b><span className="muted">Share this link with your fans:</span><input readOnly value={link(fresh)} onFocus={(e) => e.target.select()} /><button className="btn pink" onClick={() => copy(fresh)}>COPY LINK</button></div>}
    {bill && <div className="card"><span className="label">PLAN</span>
      {bill.active ? <span>Active until {new Date(bill.active_until * 1000).toLocaleDateString()}</span> : <span>{bill.free_left > 0 ? `${bill.free_left} of 2 free games left` : 'Free games used up'}</span>}
      <button className="btn ghost" onClick={pay}>{bill.active ? 'ADD 30 DAYS · $15' : 'UNLIMITED GAMES · $15 / 30 DAYS'}</button></div>}
    {games.length === 0 && <p className="muted pad">No games yet. Make your first one.</p>}
    {games.map((g) => (<div key={g.id} className="card">
      <div className="row" style={{ justifyContent: 'space-between' }}><b>{g.title}</b><span className="tag">{g.status}</span></div>
      <span className="muted">{g.players} players{g.status === 'live' ? ` · ${left(g.ends_at)} left` : ''}</span>
      <div className="grid2"><button className="btn ghost" onClick={() => copy(g.id)}>COPY LINK</button><button className="btn ghost" onClick={() => show(g.id)}>PLAYERS</button></div>
      {open === g.id && <>
        <table className="tbl"><thead><tr><th>Name</th><th>Handle</th><th>Score</th><th>Won</th></tr></thead><tbody>
          {board.map((p, i) => <tr key={i}><td>{p.name}</td><td>{p.platform ? `${p.platform} ` : ''}{p.username || ''}</td><td>{p.correct ?? '–'}/{p.total ?? '–'}</td><td>{p.prizes_won ? '🎁' : '–'}</td></tr>)}</tbody></table>
        <button className="btn ghost" onClick={() => csv(g.id)}>EXPORT CSV</button>
        <textarea rows={2} placeholder="Update the note winners see" value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="btn ghost" onClick={() => saveNote(g.id)}>SAVE NOTE</button></>}
    </div>))}
  </div>);
}
