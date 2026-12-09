import { useEffect, useState } from 'react';
import { api, left, link, Json } from '../api';
import { GameArt } from '../design/GameArt';
import { KINDS, kindOf, hexOf } from '../kinds';
import { Shown } from '../Media';
import * as u from '../ui';
import { Intro } from './Intro';

type Step = 'intro' | 'play' | 'join' | 'sent' | 'result';
const PLATFORMS = ['X', 'Instagram', 'TikTok', 'OnlyFans', 'Fansly', 'Other'];

/** Creator chip: opens their profile. */
export const CreatorChip = ({ id, name, dark }: { id?: string; name: string; dark?: boolean }) => (
  <a href={id ? '/c/' + id : undefined} style={{ display: 'inline-flex', alignItems: 'center', gap: 10, color: '#FFFFFF', textDecoration: 'none', background: dark ? u.C.s : 'rgba(18,10,26,.6)', borderRadius: 999, padding: '5px 16px 5px 5px' }}>
    <span style={{ width: 34, height: 34, borderRadius: '50%', background: u.C.pink, display: 'flex', alignItems: 'center', justifyContent: 'center', color: u.C.ink, font: `700 15px ${u.serif}` }}>{(name || '?')[0].toUpperCase()}</span>
    <span style={{ fontWeight: 800, fontSize: 14 }}>{name}</span>
  </a>);

export function Fan({ id }: { id: string }) {
  const [g, setG] = useState<Json>(null); const [missing, setMissing] = useState(false);
  const [step, setStep] = useState<Step>('intro'); const [picks, setPicks] = useState<Record<string, string>>({});
  const [f, setF] = useState({ name: '', platform: '', username: '', email: '' }); const [err, setErr] = useState('');
  const [wall, setWall] = useState<Json>(null); const [more, setMore] = useState<Json>(null); const [copied, setCopied] = useState(false);

  const load = async () => { const r = await api('/g/' + id); if (!r.ok) { setMissing(true); return null; } setG(r.data); return r.data; };
  const result = async () => { setStep('result'); scrollTo(0, 0); const w = await api(`/g/${id}/prizes`); setWall(w.ok ? w.data : { won: false, prizes: [], game: {} }); const m = await api(`/g/${id}/more`); if (m.ok) setMore(m.data); };
  useEffect(() => { load().then((d) => { if (!d) return; if (d.status === 'closed') return result(); if (d.joined && localStorage.getItem('picked-' + id)) setStep('sent'); }); }, [id]);

  const send = async () => { const r = await api(`/g/${id}/picks`, { picks }); if (!r.ok) return setErr(r.status === 409 ? 'Time is up for this game.' : 'That did not go through. Try again.'); try { localStorage.setItem('picked-' + id, '1'); } catch { /* storage off */ } setStep('sent'); scrollTo(0, 0); };
  const submit = async () => {
    setErr('');
    if (g.questions.some((q: Json) => !String(picks[q.id] || '').trim())) return setErr(g.questions.length > 1 ? 'Answer every question first.' : 'Pick an answer first.');
    if (!g.joined) { if (step !== 'join') return setStep('join'); if (!f.name.trim()) return setErr('Add your name so you can win.'); const r = await api(`/g/${id}/play`, f); if (!r.ok) return setErr('Could not join. The game may have ended.'); setG({ ...g, joined: true }); }
    send();
  };
  const share = async () => { const url = link(id); try { if (navigator.share) await navigator.share({ title: g.title, url }); else { await navigator.clipboard.writeText(url); setCopied(true); } } catch { /* cancelled */ } };

  if (missing) return (<div style={{ ...u.page, justifyContent: 'center', padding: 24, gap: 20 }}><h1 style={u.h1}>This game is not available.</h1><a href="/"><button style={u.btnPink}>SEE OTHER GAMES</button></a></div>);
  if (!g) return <div style={u.page} />;
  const art = kindOf(g.art), K = KINDS[art];
  const prize = g.prize_teasers?.[0];

  if (step === 'intro') return <Intro g={{ ...g, questions: g.questions.length, prize: prize ? { title: prize.title, image_url: prize.image_url } : null }} onStart={() => { if (g.status === 'closed') result(); else { setStep('play'); scrollTo(0, 0); } }} />;

  const Photo = ({ h }: { h: number }) => (<div style={{ margin: '0 16px', height: h, borderRadius: 28, overflow: 'hidden', position: 'relative' }}>
    {g.cover_url ? <Shown src={g.cover_url} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <GameArt kind={art} h={h + 'px'} />}</div>);
  const Bar = ({ back }: { back?: () => void }) => (<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px 0' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      {back && <button onClick={back} aria-label="Back" style={{ ...u.back, background: u.C.s, border: 0, cursor: 'pointer' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg></button>}
      <CreatorChip id={g.creator_id} name={g.creator_name} dark />
    </div>
    {g.status === 'live' && <span style={{ ...u.eyebrow, color: u.C.pink }}>{left(g.ends_at)} LEFT</span>}
  </div>);

  if (step === 'result') {
    const won = wall?.won;
    return (<div style={{ ...u.page, gap: 18 }}><Bar />
      {!wall ? null : won ? <>
        <div style={{ padding: '6px 20px 0', display: 'flex', flexDirection: 'column', gap: 6, textAlign: 'center' }}><span style={{ ...u.eyebrow, color: u.C.pink }}>YOU WON</span><h1 style={u.h1}>Your prize is here</h1></div>
        {wall.game.note && <section style={{ ...u.section, background: '#2A1440' }}><span style={u.eyebrow}>FROM {g.creator_name.toUpperCase()}</span><span style={{ fontSize: 16, lineHeight: 1.5 }}>{wall.game.note}</span></section>}
        {wall.prizes.map((p: Json) => <section key={p.id} style={{ ...u.section, padding: 0, overflow: 'hidden' }}>
          {p.image_url && <Shown src={p.image_url} controls style={{ width: '100%', maxHeight: 520, objectFit: 'cover', display: 'block', background: '#000' }} />}
          <div style={{ padding: '18px 20px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ margin: 0, font: `700 22px ${u.serif}` }}>{p.title}</h2>
            {p.description && <p style={{ ...u.lead, margin: 0 }}>{p.description}</p>}
            {p.code && <label style={u.label}>Your code<input readOnly style={u.input} value={p.code} onFocus={(e) => e.target.select()} /></label>}
            {p.link && <a href={p.link} target="_blank" rel="noopener noreferrer"><button style={u.btnPink}>OPEN</button></a>}
          </div></section>)}
      </> : <><Photo h={220} /><div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 8, textAlign: 'center' }}><span style={u.eyebrow}>GAME OVER</span><h1 style={u.h1}>{g.joined ? 'Not this time.' : 'This game has ended.'}</h1><p style={u.lead}>Try one of these.</p></div></>}
      {more && [['More from ' + g.creator_name, more.creator], ['Other games', more.recommended]].map(([t, list]: any) => list.length > 0 && (
        <div key={t} style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 10 }}><span style={{ fontWeight: 800, fontSize: 16 }}>{t}</span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>{list.map((x: Json) => <a key={x.id} href={'/g/' + x.id} style={{ background: u.C.s, borderRadius: 22, overflow: 'hidden', color: '#FFFFFF', textDecoration: 'none' }}><GameArt kind={kindOf(x.art)} h="110px" /><div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 2 }}><span style={{ fontWeight: 800, fontSize: 14 }}>{x.title}</span><span style={u.small}>{left(x.ends_at)} left</span></div></a>)}</div></div>))}
      <div style={{ padding: '0 20px' }}><a href="/"><button style={u.btnGhost}>MAKE YOUR OWN GAME</button></a></div>
    </div>);
  }

  if (step === 'sent') return (<div style={{ ...u.page, gap: 18 }}><Bar /><Photo h={260} />
    <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 8, textAlign: 'center' }}><span style={{ ...u.eyebrow, color: u.C.pink }}>GUESS SENT</span><h1 style={u.h1}>You're in.</h1>
      <p style={u.lead}>Come back in {left(g.ends_at)} on this same link. If you got it right, {g.creator_name}'s prize opens here.</p></div>
    <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 12 }}><button style={u.btnWhite} onClick={share}>{copied ? 'LINK COPIED' : 'SHARE WITH A FRIEND'}</button><a href={'/c/' + g.creator_id}><button style={u.btnGhost}>MORE FROM {g.creator_name.toUpperCase()}</button></a></div>
  </div>);

  return (<div style={{ ...u.page, gap: 18 }}>
    <Bar back={() => setStep('intro')} />
    <Photo h={300} />
    <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 6 }}><span style={u.eyebrow}>{K.name.toUpperCase()}</span>{g.questions.length === 1 && <h1 style={{ margin: 0, font: `700 28px/1.2 ${u.serif}` }}>{g.questions[0].prompt}</h1>}</div>
    {g.questions.map((q: Json, i: number) => (<div key={q.id} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {g.questions.length > 1 && <div style={{ padding: '0 20px' }}><span style={{ fontWeight: 800, fontSize: 18 }}>{i + 1}. {q.prompt}</span></div>}
      {q.kind === 'pick' && q.options ? <div style={{ padding: '0 20px', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
        {q.options.map((o: string, j: number) => { const on = picks[q.id] === o; const icon = K.icons && i === 0 && q.options.length === K.icons.length ? K.icons[j] : null;
          return <button key={o} style={{ ...u.opt(on), minHeight: 68 }} onClick={() => { setErr(''); setPicks({ ...picks, [q.id]: o }); }}>
            {art === 'outfit' && hexOf(o) && <span style={{ width: 26, height: 26, borderRadius: '50%', background: hexOf(o), flex: 'none', boxShadow: on ? '0 0 0 3px #1A0B14' : 'inset 0 0 0 2px rgba(255,255,255,.2)' }} />}
            {icon && <span style={{ width: 42, height: 42, borderRadius: 12, background: on ? u.C.ink : '#FFFFFF', color: on ? u.C.pink : j === 1 || j === 2 ? '#E11D74' : u.C.ink, fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{icon}</span>}{o}</button>; })}
      </div> : <div style={{ padding: '0 20px' }}><input style={u.input} type={q.kind === 'number' ? 'number' : 'text'} placeholder={q.kind === 'number' ? 'Your number' : 'Your answer'} value={picks[q.id] || ''} onChange={(e) => setPicks({ ...picks, [q.id]: e.target.value })} /></div>}
    </div>))}
    {step === 'join' && <section style={{ ...u.section, background: '#2A1440', gap: 14 }}>
      <span style={{ font: `700 20px ${u.serif}` }}>Last thing: your name</span>
      <span style={u.small}>So {g.creator_name} knows who won. No account needed.</span>
      <input autoFocus style={{ ...u.input, background: u.C.bg }} placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <span style={u.small}>Where do you follow {g.creator_name}? (optional)</span>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{PLATFORMS.map((p) => <button key={p} style={{ ...u.chip(f.platform === p), minHeight: 36, fontSize: 13, boxShadow: 'none' }} onClick={() => setF({ ...f, platform: f.platform === p ? '' : p })}>{p}</button>)}</div>
      {f.platform && <input style={{ ...u.input, background: u.C.bg }} placeholder={`Your ${f.platform} username`} value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} />}
      <input style={{ ...u.input, background: u.C.bg }} type="email" placeholder="Email for your prize (optional)" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
    </section>}
    {err && <div style={{ ...u.err, margin: '0 20px' }}>{err}</div>}
    <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <button style={u.btnPink} onClick={submit}>{step === 'join' ? 'SEND MY GUESS' : 'CONTINUE'}</button>
      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: u.C.mut, textAlign: 'center' }}>Get it right and {g.creator_name}'s prize opens for you when time is up.</p>
    </div>
  </div>);
}
