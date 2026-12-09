import { useEffect, useState } from 'react';
import { api, left, Json } from '../api';
import { GameArt } from '../design/GameArt';
import { KINDS, kindOf, hexOf } from '../kinds';
import { Shown } from '../Media';
import * as u from '../ui';
import { Intro } from './Intro';

type Step = 'intro' | 'play' | 'result';

/** Creator chip: opens their profile. */
export const CreatorChip = ({ id, name, dark }: { id?: string; name: string; dark?: boolean }) => (
  <a href={id ? '/c/' + id : undefined} style={{ display: 'inline-flex', alignItems: 'center', gap: 10, color: '#FFFFFF', textDecoration: 'none', background: dark ? u.C.s : 'rgba(18,10,26,.6)', borderRadius: 999, padding: '5px 16px 5px 5px' }}>
    <span style={{ width: 34, height: 34, borderRadius: '50%', background: u.C.pink, display: 'flex', alignItems: 'center', justifyContent: 'center', color: u.C.ink, font: `700 15px ${u.serif}` }}>{(name || '?')[0].toUpperCase()}</span>
    <span style={{ fontWeight: 800, fontSize: 14 }}>{name}</span>
  </a>);

export function Fan({ id }: { id: string }) {
  const [g, setG] = useState<Json>(null); const [missing, setMissing] = useState(false);
  const [step, setStep] = useState<Step>('intro'); const [picks, setPicks] = useState<Record<string, string>>({});
  const [name, setName] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const [wall, setWall] = useState<Json>(null); const [more, setMore] = useState<Json>(null);

  const load = async () => { const r = await api('/g/' + id); if (!r.ok) { setMissing(true); return null; } setG(r.data); return r.data; };
  const result = async () => { setStep('result'); scrollTo(0, 0); const w = await api(`/g/${id}/prizes`); setWall(w.ok ? w.data : { won: false, prizes: [], game: {} }); const m = await api(`/g/${id}/more`); if (m.ok) setMore(m.data); };
  // Already played: straight to your result.
  useEffect(() => { load().then((d) => { if (d?.joined) result(); }); }, [id]);

  const answered = (p = picks) => g.questions.every((q: Json) => String(p[q.id] || '').trim());
  const play = async (p = picks) => {
    if (!answered(p)) return setErr('Answer every question first.');
    setErr(''); setBusy(true);
    const r = await api(`/g/${id}/guess`, { picks: p });
    setBusy(false);
    if (r.status === 409) { if (r.data?.error === 'already_played') return result(); return setErr('This game has ended.'); }
    if (!r.ok) return setErr('That did not go through. Try again.');
    setG({ ...g, joined: true }); result();
  };
  // one question: tapping your answer is the move
  const choose = (qid: string, v: string) => { if (busy) return; setErr(''); const next = { ...picks, [qid]: v }; setPicks(next); if (g.questions.length === 1) setTimeout(() => play(next), 300); };
  const claim = async () => {
    if (!name.trim()) return setErr('Type your name.');
    setErr(''); setBusy(true);
    const r = await api(`/g/${id}/name`, { name }); setBusy(false);
    if (!r.ok) return setErr('That did not go through. Try again.');
    const w = await api(`/g/${id}/prizes`); if (w.ok) setWall({ ...w.data, justOpened: true });
  };

  if (missing) return (<div style={{ ...u.page, justifyContent: 'center', padding: 24, gap: 20 }}><h1 style={u.h1}>This game is not available.</h1><a href="/"><button style={u.btnPink}>SEE OTHER GAMES</button></a></div>);
  if (!g) return <div style={u.page} />;
  const art = kindOf(g.art), K = KINDS[art];
  const prize = g.prize_teasers?.[0];

  if (step === 'intro') return <Intro g={{ ...g, questions: g.questions.length, prize: prize ? { title: prize.title, image_url: prize.image_url } : null }} onStart={() => { if (g.status === 'live') { setStep('play'); scrollTo(0, 0); } }} />;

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
    if (!wall) return <div style={u.page} />;
    const others = more ? [...more.creator, ...more.recommended] : [];
    const mine = (wall.picks || []).map((x: Json) => x.value).join(' · ');
    const Tiles = () => others.length > 0 ? (<div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <span style={{ padding: '0 20px', fontWeight: 800, fontSize: 17 }}>{more.creator.length ? `More from ${g.creator_name}` : 'Play another'}</span>
      <div style={{ display: 'flex', gap: 12, overflowX: 'auto', padding: '0 20px 4px', scrollSnapType: 'x mandatory' }}>{others.map((x: Json) => <a key={x.id} href={'/g/' + x.id} style={{ flex: '0 0 62%', scrollSnapAlign: 'start', background: u.C.s, borderRadius: 24, overflow: 'hidden', color: '#FFFFFF', textDecoration: 'none' }}><GameArt kind={kindOf(x.art)} h="140px" /><div style={{ padding: '14px 16px 16px', display: 'flex', flexDirection: 'column', gap: 4 }}><span style={{ fontWeight: 800, fontSize: 15 }}>{x.title}</span><span style={u.small}>{left(x.ends_at)} left</span></div></a>)}</div></div>) : null;

    if (wall.won) return (<div style={{ ...u.page, gap: 22, position: 'relative', overflow: 'hidden' }}>
      <div aria-hidden style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 20 }}>{Array.from({ length: 42 }, (_, i) => <span key={i} style={{ position: 'absolute', left: `${(i * 37) % 100}%`, top: 0, width: 8 + (i % 3) * 3, height: 14 - (i % 3) * 3, borderRadius: i % 4 === 0 ? '50%' : 2, background: ['#FF4FA3', '#9B6BFF', '#FFD166', '#FFFFFF', '#2BD67B'][i % 5], animation: `vg-fall ${2.2 + (i % 7) * 0.25}s ${(i % 10) * 0.12}s ease-in forwards`, transform: 'translateY(-10vh)' }} />)}</div>
      <Bar />
      <div style={{ padding: '18px 20px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, textAlign: 'center' }}>
        <span className="vg-pop" style={{ width: 96, height: 96, borderRadius: '50%', background: u.C.pink, boxShadow: `0 0 0 10px rgba(255,79,163,.18), 0 0 60px rgba(255,79,163,.55)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#1A0B14" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
        <h1 className="vg-up" style={{ margin: 0, font: `700 40px/1.05 ${u.serif}`, animationDelay: '.15s' }}>You got it!</h1>
        <span className="vg-up" style={{ animationDelay: '.25s', background: u.C.s, borderRadius: 999, padding: '9px 16px', fontWeight: 800, fontSize: 15 }}>{wall.total > 1 ? `${wall.correct} of ${wall.total} right` : <>{mine} <span style={{ color: '#2BD67B' }}>✓</span></>}</span>
      </div>
      {wall.needs_name ? (<div className="vg-up" style={{ margin: '0 16px', background: u.C.s, borderRadius: 28, overflow: 'hidden', animationDelay: '.35s' }}>
        <div style={{ position: 'relative', height: 200, background: 'linear-gradient(135deg,#FF4FA3,#9B6BFF)', overflow: 'hidden' }}>
          {wall.teaser?.image_url && <Shown src={wall.teaser.image_url} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(22px)', transform: 'scale(1.2)' }} />}
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, background: 'rgba(18,10,26,.25)' }}>
            <span style={{ width: 60, height: 60, borderRadius: '50%', background: 'rgba(18,10,26,.7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg></span>
            <span style={{ fontWeight: 800, fontSize: 17, textShadow: '0 2px 12px rgba(0,0,0,.5)' }}>{wall.teaser?.title || 'Your prize'}</span></div>
        </div>
        <div style={{ padding: '20px 20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span style={{ font: `700 24px ${u.serif}` }}>Who's playing?</span>
          <span style={{ ...u.small, marginTop: -8 }}>Your name opens the prize, so {g.creator_name} knows who won.</span>
          <input autoFocus value={name} onChange={(e) => { setErr(''); setName(e.target.value); }} onKeyDown={(e) => e.key === 'Enter' && claim()} placeholder="Your name" style={{ ...u.input, font: `700 22px ${u.serif}`, padding: '18px', background: u.C.bg, borderRadius: 18 }} />
          {err && <div style={u.err}>{err}</div>}
          <button style={u.btnPink} disabled={busy} onClick={claim}>{busy ? 'OPENING…' : 'OPEN MY PRIZE'}</button>
        </div></div>) : <>
        {wall.prizes.map((p: Json) => <div key={p.id} className="vg-up" style={{ margin: '0 16px', background: u.C.s, borderRadius: 28, overflow: 'hidden', animationDelay: '.35s' }}>
          {p.image_url && <div style={{ overflow: 'hidden', background: '#000' }}><Shown src={p.image_url} controls style={{ width: '100%', maxHeight: 540, objectFit: 'cover', display: 'block', animation: wall.justOpened ? 'vg-unblur .9s ease-out both' : undefined }} /></div>}
          <div style={{ padding: '18px 20px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span style={{ ...u.eyebrow, color: u.C.pink }}>YOUR PRIZE</span>
            <span style={{ font: `700 24px ${u.serif}` }}>{p.title}</span>
            {p.description && <p style={{ ...u.lead, margin: 0 }}>{p.description}</p>}
            {p.code && <button onClick={() => navigator.clipboard?.writeText(p.code)} style={{ border: `2px dashed ${u.C.pink}`, background: 'transparent', color: '#FFFFFF', borderRadius: 16, padding: '14px 16px', display: 'flex', justifyContent: 'space-between', font: '800 18px Inter, sans-serif', letterSpacing: '.08em', cursor: 'pointer' }}>{p.code}<span style={{ fontSize: 12, color: u.C.pink, letterSpacing: '.1em' }}>COPY</span></button>}
            {p.link && <a href={p.link} target="_blank" rel="noopener noreferrer"><button style={u.btnPink}>OPEN</button></a>}
          </div></div>)}
        {wall.game.note && <div className="vg-up" style={{ margin: '0 16px', display: 'flex', gap: 12, alignItems: 'flex-end', animationDelay: '.5s' }}>
          <span style={{ width: 40, height: 40, borderRadius: '50%', background: u.C.pink, color: u.C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', font: `700 17px ${u.serif}`, flex: 'none' }}>{g.creator_name[0]?.toUpperCase()}</span>
          <span style={{ background: '#2A1440', borderRadius: '22px 22px 22px 6px', padding: '14px 16px', fontSize: 16, lineHeight: 1.5 }}>{wall.game.note}<span style={{ display: 'block', ...u.small, marginTop: 6 }}>{g.creator_name}</span></span>
        </div>}
      </>}
      <Tiles />
    </div>);

    // missed, or the game ended before you played
    const missed = wall.correct != null;
    return (<div style={{ ...u.page, gap: 22 }}>
      <div style={{ position: 'relative', height: 300, overflow: 'hidden' }}>
        {g.cover_url ? <Shown src={g.cover_url} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(.6) brightness(.6)' }} /> : <div style={{ filter: 'grayscale(.6) brightness(.6)', height: '100%' }}><GameArt kind={art} h="300px" /></div>}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #120A1A 5%, rgba(18,10,26,0) 60%)' }} />
        <span style={{ position: 'absolute', left: 16, top: 16 }}><CreatorChip id={g.creator_id} name={g.creator_name} /></span>
        {missed && <span className="vg-pop" style={{ position: 'absolute', left: '50%', top: '42%', marginLeft: -92, width: 184, textAlign: 'center', border: `4px solid ${u.C.pink}`, color: u.C.pink, borderRadius: 14, padding: '8px 0', font: '800 28px Inter, sans-serif', letterSpacing: '.12em', background: 'rgba(18,10,26,.6)', animation: 'vg-pop .5s both, vg-shake .5s .5s', transform: 'rotate(-8deg)' }}>MISSED</span>}
      </div>
      <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 12, marginTop: -40, position: 'relative' }}>
        <h1 className="vg-up" style={{ margin: 0, font: `700 40px/1.05 ${u.serif}` }}>{missed ? 'So close.' : 'This one has ended.'}</h1>
        {missed && <span className="vg-up" style={{ alignSelf: 'flex-start', background: u.C.s, borderRadius: 999, padding: '9px 16px', fontWeight: 800, fontSize: 15, animationDelay: '.1s' }}>{wall.total > 1 ? `${wall.correct} of ${wall.total} right` : <>You said <span style={{ textDecoration: 'line-through', textDecorationColor: u.C.pink, textDecorationThickness: 3 }}>{mine}</span></>}</span>}
        <p className="vg-up" style={{ ...u.lead, animationDelay: '.15s' }}>{missed ? `The prize stays locked this time. ${g.creator_name} has more games, your next one could be it.` : `${g.creator_name} has more games to play.`}</p>
      </div>
      {g.prize_teasers?.[0] && <div className="vg-up" style={{ margin: '0 16px', background: u.C.s, borderRadius: 24, padding: 12, display: 'flex', alignItems: 'center', gap: 14, opacity: 0.75, animationDelay: '.2s' }}>
        <span style={{ width: 64, height: 64, borderRadius: 16, overflow: 'hidden', flex: 'none', background: 'linear-gradient(135deg,#4A3A5E,#2B1D40)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#C4B5DA" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg></span>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}><span style={u.eyebrow}>LOCKED</span><span style={{ fontWeight: 800, fontSize: 16 }}>{g.prize_teasers[0].title}</span></span></div>}
      {others[0] && <div style={{ padding: '0 20px' }}><a href={'/g/' + others[0].id}><button style={u.btnPink}>PLAY ANOTHER GAME</button></a></div>}
      <Tiles />
      <div style={{ padding: '0 20px' }}><a href={'/c/' + g.creator_id}><button style={u.btnGhost}>SEE {g.creator_name.toUpperCase()}'S PROFILE</button></a></div>
    </div>);
  }

  return (<div style={{ ...u.page, gap: 18 }}>
    <Bar back={() => setStep('intro')} />
    <Photo h={300} />
    <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 6 }}><span style={u.eyebrow}>{K.name.toUpperCase()}</span>{g.questions.length === 1 && <h1 style={{ margin: 0, font: `700 28px/1.2 ${u.serif}` }}>{g.questions[0].prompt}</h1>}</div>
    {g.questions.map((q: Json, i: number) => (<div key={q.id} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {g.questions.length > 1 && <div style={{ padding: '0 20px' }}><span style={{ fontWeight: 800, fontSize: 18 }}>{i + 1}. {q.prompt}</span></div>}
      {q.kind === 'pick' && q.options ? <div style={{ padding: '0 20px', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
        {q.options.map((o: string, j: number) => { const on = picks[q.id] === o; const icon = K.icons && i === 0 && q.options.length === K.icons.length ? K.icons[j] : null;
          return <button key={o} style={{ ...u.opt(on), minHeight: 68 }} onClick={() => choose(q.id, o)}>
            {art === 'outfit' && hexOf(o) && <span style={{ width: 26, height: 26, borderRadius: '50%', background: hexOf(o), flex: 'none', boxShadow: on ? '0 0 0 3px #1A0B14' : 'inset 0 0 0 2px rgba(255,255,255,.2)' }} />}
            {icon && <span style={{ width: 42, height: 42, borderRadius: 12, background: on ? u.C.ink : '#FFFFFF', color: on ? u.C.pink : j === 1 || j === 2 ? '#E11D74' : u.C.ink, fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{icon}</span>}{o}</button>; })}
      </div> : <div style={{ padding: '0 20px' }}><input style={u.input} type={q.kind === 'number' ? 'number' : 'text'} placeholder={q.kind === 'number' ? 'Your number' : 'Your answer'} value={picks[q.id] || ''} onChange={(e) => setPicks({ ...picks, [q.id]: e.target.value })} /></div>}
    </div>))}

    {err && <div style={{ ...u.err, margin: '0 20px' }}>{err}</div>}
    {(g.questions.length > 1 || g.questions[0].kind !== 'pick') && <div style={{ padding: '0 20px' }}><button style={u.btnPink} disabled={busy} onClick={() => play()}>{busy ? 'CHECKING…' : 'SEE IF I WON'}</button></div>}
    {busy && g.questions.length === 1 && <p style={{ ...u.lead, textAlign: 'center' }}>Checking…</p>}
  </div>);
}
