import { useEffect, useState } from 'react';
import { api, left, link, Json } from '../api';
type Step = 'intro' | 'join' | 'guess' | 'locked' | 'result';
export function Fan({ id }: { id: string }) {
  const [g, setG] = useState<Json>(null); const [step, setStep] = useState<Step>('intro'); const [picks, setPicks] = useState<Record<string, string>>({});
  const [f, setF] = useState({ name: '', platform: '', username: '', email: '' }); const [err, setErr] = useState(''); const [wall, setWall] = useState<Json>(null); const [more, setMore] = useState<Json>(null); const [miss, setMiss] = useState(false);
  const load = async () => { const r = await api('/g/' + id); if (!r.ok) return setErr('This game is not available.'); setG(r.data); return r.data; };
  useEffect(() => { load().then((d) => { if (!d) return; const saved = localStorage.getItem('picks-' + id); if (d.status === 'closed') return result(); if (d.joined) setStep(saved ? 'locked' : 'guess'); }); }, [id]);
  const result = async () => { setStep('result'); const w = await api(`/g/${id}/prizes`); if (w.ok) { setWall(w.data); setMiss(!w.data.won); } else setMiss(true); const m = await api(`/g/${id}/more`); if (m.ok) setMore(m.data); };
  useEffect(() => { if (g && g.status === 'live' && step === 'locked') { const t = setInterval(() => { if (Date.now() / 1000 >= g.ends_at) { clearInterval(t); load().then((d) => d?.status === 'closed' ? result() : null); } }, 5000); return () => clearInterval(t); } }, [g, step]);
  const join = async () => { setErr(''); const r = await api(`/g/${id}/play`, f); if (!r.ok) return setErr('Add your name to play'); setStep('guess'); };
  const lock = async () => { setErr(''); const r = await api(`/g/${id}/picks`, { picks }); if (!r.ok) return setErr('Time is up or something went wrong'); localStorage.setItem('picks-' + id, '1'); setStep('locked'); };
  if (err && !g) return <div className="wrap pad"><p className="muted" style={{ paddingTop: 40 }}>{err}</p><a href="#/">Make your own game</a></div>;
  if (!g) return <div className="wrap" />;
  const prizeImg = g.prize_teasers?.[0]?.image_url;
  const Hero = ({ h = 420 }: { h?: number }) => (<div className="hero" style={{ height: h }}>{(g.cover_url || prizeImg) && <img src={g.cover_url || prizeImg} alt="" />}
    <span className="spark" style={{ left: 24, top: 90 }}>♥</span><span className="spark" style={{ right: 30, top: 150, animationDelay: '1.2s' }}>✦</span><span className="spark" style={{ left: '55%', top: 60, animationDelay: '2s' }}>♦</span><div className="fade" />
    <div style={{ position: 'absolute', left: 16, top: 16 }} className="pill"><span className="av">{g.creator_name[0]}</span><b style={{ fontSize: 14 }}>{g.creator_name}</b></div></div>);

  if (step === 'intro') return (<div className="wrap"><Hero />
    <div className="pad col" style={{ marginTop: -90, position: 'relative' }}>
      <span className="label">{g.status === 'live' ? 'LIVE GAME' : 'GAME OVER'}</span><h1 style={{ fontSize: 34, lineHeight: 1.12 }}>{g.title}</h1>{g.blurb && <p className="muted">{g.blurb}</p>}</div>
    <div className="pad" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
      <div className="stat"><b>{g.players}</b><span>playing</span></div><div className="stat"><b style={{ color: 'var(--pink)' }}>{g.status === 'live' ? left(g.ends_at) : 'Done'}</b><span>left</span></div><div className="stat"><b style={{ color: '#B794FF' }}>{g.questions.length}</b><span>question{g.questions.length > 1 ? 's' : ''}</span></div></div>
    {g.prize_teasers?.length > 0 && <div className="card"><span className="label">THE PRIZE</span>{g.prize_teasers.map((p: Json, i: number) => <div key={i} className="prize">{p.image_url && <img src={p.image_url} alt="" style={{ filter: 'blur(14px)', transform: 'scale(1.1)' }} />}<div><b>{p.title}</b><div className="muted">Unlocks for winners when time is up.</div></div></div>)}</div>}
    <div className="pad"><button className="btn pink" onClick={() => g.status === 'closed' ? result() : g.joined ? setStep('guess') : setStep('join')}>{g.status === 'closed' ? 'SEE RESULT' : 'START PLAYING'}</button></div></div>);

  if (step === 'join') return (<div className="wrap"><Hero h={240} /><div className="pad col"><h1 style={{ fontSize: 28 }}>Who's playing?</h1><p className="muted">No account needed. {g.creator_name} sees your name so you can win.</p></div>
    <div className="card"><input placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <select value={f.platform} onChange={(e) => setF({ ...f, platform: e.target.value })}><option value="">Where did you find {g.creator_name}? (optional)</option>{['X', 'Instagram', 'TikTok', 'OnlyFans', 'Fansly', 'Other'].map((p) => <option key={p}>{p}</option>)}</select>
      <input placeholder="Your username there (optional)" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} />
      <input placeholder="Email, to get your prize link (optional)" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      {err && <div className="err">{err}</div>}<button className="btn pink" onClick={join}>CONTINUE</button></div></div>);

  if (step === 'guess') return (<div className="wrap"><Hero h={240} />
    <div className="pad col"><span className="label">YOUR GUESS</span></div>
    {g.questions.map((q: Json, i: number) => (<div key={q.id} className="card"><h3 style={{ fontSize: 22 }}>{i + 1}. {q.prompt}</h3>
      {q.kind === 'pick' && q.options ? <div className="grid2">{q.options.map((o: string) => <button key={o} className={'opt' + (picks[q.id] === o ? ' on' : '')} onClick={() => setPicks({ ...picks, [q.id]: o })}>{o}</button>)}</div>
        : <input type={q.kind === 'number' ? 'number' : 'text'} placeholder={q.kind === 'number' ? 'Your number' : 'Your answer'} value={picks[q.id] || ''} onChange={(e) => setPicks({ ...picks, [q.id]: e.target.value })} />}</div>))}
    {err && <div className="err" style={{ margin: '0 16px' }}>{err}</div>}
    <div className="pad col"><button className="btn" onClick={lock}>LOCK IN MY GUESS</button><p className="muted" style={{ textAlign: 'center' }}>When time is up, winners unlock the prize from {g.creator_name}.</p></div></div>);

  if (step === 'locked') return (<div className="wrap"><Hero h={300} /><div className="pad col" style={{ textAlign: 'center' }}><h1 style={{ fontSize: 30 }}>You're in ✦</h1><p className="muted">Your guess is locked. Come back in {left(g.ends_at)} and open this same link to see if you won.</p></div>
    <div className="card"><span className="label">SHARE THE GAME</span><input readOnly value={link(id)} onFocus={(e) => e.target.select()} /><button className="btn ghost" onClick={() => navigator.clipboard?.writeText(link(id))}>COPY LINK</button></div></div>);

  // result: prize wall, or the miss page
  const won = wall?.won;
  return (<div className="wrap"><Hero h={won ? 300 : 220} />
    {wall && won ? <>
      <div className="pad col" style={{ textAlign: 'center' }}><span className="label">YOU WON</span><h1 style={{ fontSize: 32 }}>Prize unlocked ♥</h1></div>
      {wall.game.note && <div className="card" style={{ background: 'var(--s2)' }}><span className="label">FROM {g.creator_name.toUpperCase()}</span><span>{wall.game.note}</span></div>}
      {wall.prizes.map((p: Json) => <div key={p.id} className="card"><div className="prize">{p.image_url && <img src={p.image_url} alt="" />}<div className="col"><b>{p.title}</b>{p.description && <span className="muted">{p.description}</span>}{p.code && <input readOnly value={p.code} onFocus={(e) => e.target.select()} />}{p.link && <a href={p.link} target="_blank" rel="noopener noreferrer"><button className="btn pink">OPEN MY PRIZE</button></a>}</div></div></div>)}
    </> : <div className="pad col" style={{ textAlign: 'center' }}><span className="label">{miss && wall === null ? 'RESULT' : 'NOT THIS TIME'}</span><h1 style={{ fontSize: 30 }}>{miss && wall === null ? 'Game over' : 'So close.'}</h1><p className="muted">{miss && wall === null ? 'Join the next game to play for the prize.' : 'Your guess missed this time. Try these next.'}</p></div>}
    {more && [['More from ' + g.creator_name, more.creator], ['Other games to play', more.recommended]].map(([t, list]: any) => list.length > 0 && <div key={t} className="card"><span className="label">{t.toUpperCase()}</span>{list.map((x: Json) => <a key={x.id} href={'#/g/' + x.id}><div className="row" style={{ justifyContent: 'space-between', background: 'var(--s2)', borderRadius: 18, padding: 16 }}><b style={{ color: '#fff' }}>{x.title}</b><span className="muted">{left(x.ends_at)}</span></div></a>)}</div>)}
    <div className="pad"><a href="#/"><button className="btn ghost">MAKE YOUR OWN GAME</button></a></div></div>);
}
