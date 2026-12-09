import { useEffect, useState } from 'react';
import { api, left, link, Json } from '../api';
import { GameArt } from '../design/GameArt';
import { KINDS, kindOf, hexOf } from '../kinds';
import { Shown } from '../Media';
import * as u from '../ui';
import { Intro } from './Intro';

type Step = 'intro' | 'play' | 'join' | 'locked' | 'result';
const PLATFORMS = ['X', 'Instagram', 'TikTok', 'OnlyFans', 'Fansly', 'Other'];
const play = <svg width="20" height="20" viewBox="0 0 24 24" fill="#1A0B14" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>;
const share = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></svg>;

export function Fan({ id }: { id: string }) {
  const [g, setG] = useState<Json>(null); const [missing, setMissing] = useState(false);
  const [step, setStep] = useState<Step>('intro'); const [picks, setPicks] = useState<Record<string, string>>({});
  const [f, setF] = useState({ name: '', platform: '', username: '', email: '' }); const [err, setErr] = useState('');
  const [wall, setWall] = useState<Json>(null); const [more, setMore] = useState<Json>(null); const [copied, setCopied] = useState(false);

  const load = async () => { const r = await api('/g/' + id); if (!r.ok) { setMissing(true); return null; } setG(r.data); return r.data; };
  const result = async () => { setStep('result'); const w = await api(`/g/${id}/prizes`); setWall(w.ok ? w.data : { won: false, prizes: [], game: {} }); const m = await api(`/g/${id}/more`); if (m.ok) setMore(m.data); };
  useEffect(() => { load().then((d) => { if (!d) return; if (d.status === 'closed') return result(); if (d.joined && localStorage.getItem('picked-' + id)) setStep('locked'); }); }, [id]);
  useEffect(() => { if (g?.status !== 'live' || step !== 'locked') return; const t = setInterval(() => { if (Date.now() / 1000 >= g.ends_at + 30) load().then((d) => { if (d?.status === 'closed') result(); }); }, 15000); return () => clearInterval(t); }, [g, step]);

  const send = async () => { const r = await api(`/g/${id}/picks`, { picks }); if (!r.ok) return setErr(r.status === 409 ? 'Time is up for this game.' : 'That did not save. Try again.'); try { localStorage.setItem('picked-' + id, '1'); } catch { /* storage off */ } setStep('locked'); };
  const lockIn = async () => { setErr(''); if (g.questions.some((q: Json) => !String(picks[q.id] || '').trim())) return setErr('Answer every question first.'); if (!g.joined) return setStep('join'); send(); };
  const join = async () => { setErr(''); if (!f.name.trim()) return setErr('Add your name so you can win.'); const r = await api(`/g/${id}/play`, f); if (!r.ok) return setErr('Could not join. The game may have ended.'); setG({ ...g, joined: true }); send(); };
  const doShare = async () => { const url = link(id); try { if (navigator.share) await navigator.share({ title: g.title, url }); else { await navigator.clipboard.writeText(url); setCopied(true); } } catch { /* cancelled */ } };

  if (missing) return (<div style={{ ...u.page, justifyContent: 'center', padding: 24 }}><h1 style={u.h1}>This game is not available.</h1><a href="/"><button style={u.btnPink}>MAKE YOUR OWN GAME</button></a></div>);
  if (!g) return <div style={u.page} />;
  const art = kindOf(g.art), K = KINDS[art];
  const prize = g.prize_teasers?.[0];

  const Hero = ({ h }: { h: number }) => (<div style={{ position: 'relative', height: h, overflow: 'hidden' }}>
    {g.cover_url ? <Shown src={g.cover_url} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <GameArt kind={art} h={h + 'px'} />}
    <div style={{ position: 'absolute', left: 16, right: 16, top: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#FFFFFF', background: 'rgba(18,10,26,.6)', borderRadius: 999, padding: '5px 16px 5px 5px' }}>
        <span style={{ width: 40, height: 40, borderRadius: '50%', background: u.C.pink, display: 'flex', alignItems: 'center', justifyContent: 'center', color: u.C.ink, font: `700 18px ${u.serif}` }}>{g.creator_name[0]?.toUpperCase()}</span>
        <span style={{ fontWeight: 800, fontSize: 14 }}>{g.creator_name}</span>
      </span>
      <span style={{ background: u.C.ink, borderRadius: 999, padding: '11px 14px', fontWeight: 800, fontSize: 13 }}>{g.status === 'live' ? 'Live' : 'Ended'}</span>
    </div>
    {step === 'play' && <div style={{ position: 'absolute', right: 14, bottom: 18, display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
      <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 800 }}><a href="#guess" onClick={(e) => { e.preventDefault(); document.getElementById('guess')?.scrollIntoView({ behavior: 'smooth' }); }} aria-label="Play" style={{ width: 52, height: 52, borderRadius: '50%', background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{play}</a>Play</span>
      <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 800 }}><button onClick={doShare} aria-label="Share" style={{ width: 52, height: 52, border: 0, borderRadius: '50%', background: u.C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>{share}</button>{copied ? 'Copied' : 'Share'}</span>
    </div>}
  </div>);

  const Stats = () => (<div style={{ padding: '0 20px', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
    <div style={u.stat}><span style={u.statB}>{g.players}</span><span style={u.small}>playing</span></div>
    <div style={u.stat}><span style={{ ...u.statB, color: u.C.pink }}>{g.status === 'live' ? left(g.ends_at) : 'Done'}</span><span style={u.small}>left</span></div>
    <div style={u.stat}><span style={{ ...u.statB, color: '#B794FF', fontSize: 18, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{prize?.title || 'Prize'}</span><span style={u.small}>prize</span></div>
  </div>);

  const MoreGames = () => more && (<>{[['MORE FROM ' + g.creator_name.toUpperCase(), more.creator], ['MORE GAMES TO PLAY', more.recommended]].map(([t, list]: any) => list.length > 0 && (
    <div key={t} style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 10 }}><span style={u.eyebrow}>{t}</span>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>{list.map((x: Json) => <a key={x.id} href={'/g/' + x.id} style={{ background: u.C.s, borderRadius: 22, overflow: 'hidden', color: '#FFFFFF', textDecoration: 'none' }}><GameArt kind={kindOf(x.art)} h="110px" /><div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 2 }}><span style={{ fontWeight: 800, fontSize: 14 }}>{x.title}</span><span style={u.small}>{left(x.ends_at)} left</span></div></a>)}</div></div>))}</>);

  if (step === 'result') {
    const won = wall?.won;
    return (<div style={u.page}><Hero h={won ? 300 : 240} />
      {!wall ? null : won ? <>
        <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 6, textAlign: 'center' }}><span style={{ ...u.eyebrow, color: u.C.pink }}>YOU WON</span><h1 style={u.h1}>Prize unlocked</h1></div>
        {wall.game.note && <section style={{ ...u.section, background: '#2A1440' }}><span style={u.eyebrow}>FROM {g.creator_name.toUpperCase()}</span><span style={{ fontSize: 16, lineHeight: 1.5 }}>{wall.game.note}</span></section>}
        {wall.prizes.map((p: Json) => <section key={p.id} style={{ ...u.section, padding: 0, overflow: 'hidden' }}>
          {p.image_url && <Shown src={p.image_url} controls style={{ width: '100%', maxHeight: 480, objectFit: 'cover', display: 'block', background: '#000' }} />}
          <div style={{ padding: '20px 20px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ ...u.h2, fontSize: 22, fontFamily: u.serif }}>{p.title}</h2>
            {p.description && <p style={{ ...u.lead, margin: 0 }}>{p.description}</p>}
            {p.code && <label style={u.label}>Your code<input readOnly style={u.input} value={p.code} onFocus={(e) => e.target.select()} /></label>}
            {p.link && <a href={p.link} target="_blank" rel="noopener noreferrer"><button style={u.btnPink}>OPEN MY PRIZE</button></a>}
          </div></section>)}
      </> : <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 8, textAlign: 'center' }}><span style={u.eyebrow}>NOT THIS TIME</span><h1 style={u.h1}>So close.</h1><p style={u.lead}>{g.joined ? 'Your guess missed this one. Try another game.' : 'This game has ended. Try another one.'}</p></div>}
      <MoreGames />
      <div style={{ padding: '0 20px' }}><a href="/"><button style={u.btnGhost}>MAKE YOUR OWN GAME</button></a></div>
    </div>);
  }

  if (step === 'intro') return <Intro g={{ ...g, questions: g.questions.length, prize: prize ? { title: prize.title, image_url: prize.image_url } : null }} onStart={() => (g.status === 'closed' ? result() : setStep('play'))} />;

  if (step === 'locked') return (<div style={u.page}><Hero h={300} /><Stats />
    <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 8, textAlign: 'center' }}><span style={{ ...u.eyebrow, color: u.C.pink }}>LOCKED IN</span><h1 style={u.h1}>You're in.</h1>
      <p style={u.lead}>Come back in {left(g.ends_at)} and open this same link. If you're right, {g.creator_name}'s prize unlocks here.</p></div>
    <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 12 }}><button style={u.btnWhite} onClick={doShare}>{copied ? 'LINK COPIED' : 'SHARE THE GAME'}</button></div>
  </div>);

  return (<div style={u.page}><Hero h={240} /><Stats />
    <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 6 }}><span style={u.eyebrow}>{K.name.toUpperCase()}</span><h1 style={{ margin: 0, font: `700 30px/1.2 ${u.serif}` }}>{g.title}</h1>{g.blurb && <p style={u.lead}>{g.blurb}</p>}</div>
    <div id="guess" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {g.questions.map((q: Json, i: number) => (<div key={q.id} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {g.questions.length > 1 && <div style={{ padding: '0 20px' }}><span style={{ fontWeight: 800, fontSize: 17 }}>{i + 1}. {q.prompt}</span></div>}
        {q.kind === 'pick' && q.options ? <div style={{ padding: '0 20px', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
          {q.options.map((o: string, j: number) => { const on = picks[q.id] === o; const icon = K.icons && i === 0 && q.options.length === K.icons.length ? K.icons[j] : null;
            return <button key={o} disabled={g.status !== 'live'} style={u.opt(on)} onClick={() => setPicks({ ...picks, [q.id]: o })}>
              {art === 'outfit' && hexOf(o) && <span style={{ width: 28, height: 28, borderRadius: '50%', background: hexOf(o), flex: 'none', boxShadow: 'inset 0 0 0 2px rgba(255,255,255,.2)' }} />}{icon && <span style={{ width: 48, height: 48, borderRadius: 14, background: on ? u.C.ink : '#FFFFFF', color: on ? u.C.pink : j === 1 || j === 2 ? '#E11D74' : u.C.ink, fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{icon}</span>}{o}</button>; })}
        </div> : <div style={{ padding: '0 20px' }}><input style={u.input} type={q.kind === 'number' ? 'number' : 'text'} placeholder={q.kind === 'number' ? 'Your number' : 'Your answer'} value={picks[q.id] || ''} onChange={(e) => setPicks({ ...picks, [q.id]: e.target.value })} /></div>}
      </div>))}
    </div>
    {step === 'join' && <section style={{ ...u.section, background: '#2A1440' }}>
      <span style={{ fontWeight: 800, fontSize: 17 }}>Who's playing?</span>
      <span style={u.small}>No account. {g.creator_name} sees your name so you can win.</span>
      <input style={{ ...u.input, background: u.C.bg }} placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{PLATFORMS.map((p) => <button key={p} style={{ ...u.chip(f.platform === p), height: 36, fontSize: 13 }} onClick={() => setF({ ...f, platform: f.platform === p ? '' : p })}>{p}</button>)}</div>
      {f.platform && <input style={{ ...u.input, background: u.C.bg }} placeholder={`Your ${f.platform} username`} value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} />}
      <input style={{ ...u.input, background: u.C.bg }} placeholder="Email, to get your prize (optional)" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
    </section>}
    {err && <div style={{ ...u.err, margin: '0 20px' }}>{err}</div>}
    <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <button style={u.btnWhite} onClick={step === 'join' ? join : lockIn}>LOCK IN MY GUESS</button>
      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: u.C.mut, textAlign: 'center' }}>When time is up, everyone who gets it right unlocks the prize from {g.creator_name}.</p>
    </div>
  </div>);
}
