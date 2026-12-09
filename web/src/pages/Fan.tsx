import { useEffect, useState } from 'react';
import { api, left, Json } from '../api';
import { GameArt } from '../design/GameArt';
import { KINDS, kindOf, hexOf } from '../kinds';
import { Shown } from '../Media';
import * as u from '../ui';
import { Intro } from './Intro';

type Step = 'intro' | 'play' | 'join' | 'result';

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

  const answered = () => g.questions.every((q: Json) => String(picks[q.id] || '').trim());
  const choose = (qid: string, v: string) => { setErr(''); const next = { ...picks, [qid]: v }; setPicks(next);
    // one question: tapping your answer is the move; go straight to your name
    if (g.questions.length === 1) setTimeout(() => { setStep('join'); scrollTo(0, 0); }, 250); };
  const toName = () => { if (!answered()) return setErr('Answer every question first.'); setErr(''); setStep('join'); scrollTo(0, 0); };
  const play = async () => {
    if (!name.trim()) return setErr('Type your name.');
    setErr(''); setBusy(true);
    const r = await api(`/g/${id}/guess`, { name, picks });
    setBusy(false);
    if (r.status === 409) { if (r.data?.error === 'already_played') return result(); return setErr('This game has ended.'); }
    if (!r.ok) return setErr('That did not go through. Try again.');
    setG({ ...g, joined: true }); result();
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

  if (step === 'join') return (<div style={{ ...u.page, gap: 20 }}>
    <Bar back={() => setStep('play')} />
    <div style={{ padding: '24px 20px 0', display: 'flex', flexDirection: 'column', gap: 18 }}>
      <span style={{ alignSelf: 'flex-start', background: u.C.pink, color: u.C.ink, borderRadius: 999, padding: '8px 14px', fontWeight: 800, fontSize: 14 }}>Your answer: {g.questions.map((q: Json) => picks[q.id]).join(' · ')}</span>
      <h1 style={{ margin: 0, font: `700 34px/1.12 ${u.serif}` }}>Who's playing?</h1>
      <input autoFocus value={name} onChange={(e) => { setErr(''); setName(e.target.value); }} onKeyDown={(e) => e.key === 'Enter' && play()} placeholder="Your name"
        style={{ ...u.input, font: `700 26px ${u.serif}`, padding: '20px 18px', background: u.C.s, borderRadius: 22 }} />
      {err && <div style={u.err}>{err}</div>}
      <button style={u.btnPink} disabled={busy} onClick={play}>{busy ? 'CHECKING…' : 'SEE IF I WON'}</button>
    </div>
  </div>);

  if (step === 'result') {
    const won = wall?.won;
    return (<div style={{ ...u.page, gap: 18 }}><Bar />
      {!wall ? <div style={{ height: 300 }} /> : won ? <>
        <div style={{ padding: '10px 20px 0', display: 'flex', flexDirection: 'column', gap: 8, textAlign: 'center', alignItems: 'center' }}>
          <span style={{ fontSize: 56, lineHeight: 1 }}>🎉</span>
          <h1 style={{ ...u.h1, fontSize: 34 }}>You got it!</h1>
          <p style={u.lead}>{wall.total > 1 ? `${wall.correct} of ${wall.total} right. ` : ''}Here's your prize from {g.creator_name}.</p></div>
        {wall.game.note && <section style={{ ...u.section, background: '#2A1440' }}><span style={u.eyebrow}>FROM {g.creator_name.toUpperCase()}</span><span style={{ fontSize: 16, lineHeight: 1.5 }}>{wall.game.note}</span></section>}
        {wall.prizes.map((p: Json) => <section key={p.id} style={{ ...u.section, padding: 0, overflow: 'hidden' }}>
          {p.image_url && <Shown src={p.image_url} controls style={{ width: '100%', maxHeight: 520, objectFit: 'cover', display: 'block', background: '#000' }} />}
          <div style={{ padding: '18px 20px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ margin: 0, font: `700 22px ${u.serif}` }}>{p.title}</h2>
            {p.description && <p style={{ ...u.lead, margin: 0 }}>{p.description}</p>}
            {p.code && <label style={u.label}>Your code<input readOnly style={u.input} value={p.code} onFocus={(e) => e.target.select()} /></label>}
            {p.link && <a href={p.link} target="_blank" rel="noopener noreferrer"><button style={u.btnPink}>OPEN</button></a>}
          </div></section>)}
      </> : <><Photo h={220} /><div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 8, textAlign: 'center' }}>
        <h1 style={u.h1}>{wall.correct == null ? 'This game has ended.' : 'Not this time.'}</h1>
        <p style={u.lead}>{wall.correct == null ? `Try another game from ${g.creator_name}.` : wall.total > 1 ? `You got ${wall.correct} of ${wall.total}. Try another game.` : 'Wrong guess. Try another game.'}</p></div></>}
      {more && [['More from ' + g.creator_name, more.creator], ['Other games', more.recommended]].map(([t, list]: any) => list.length > 0 && (
        <div key={t} style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 10 }}><span style={{ fontWeight: 800, fontSize: 16 }}>{t}</span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>{list.map((x: Json) => <a key={x.id} href={'/g/' + x.id} style={{ background: u.C.s, borderRadius: 22, overflow: 'hidden', color: '#FFFFFF', textDecoration: 'none' }}><GameArt kind={kindOf(x.art)} h="110px" /><div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 2 }}><span style={{ fontWeight: 800, fontSize: 14 }}>{x.title}</span><span style={u.small}>{left(x.ends_at)} left</span></div></a>)}</div></div>))}
      <div style={{ padding: '0 20px' }}><a href="/"><button style={u.btnGhost}>MAKE YOUR OWN GAME</button></a></div>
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
    {(g.questions.length > 1 || g.questions[0].kind !== 'pick') && <div style={{ padding: '0 20px' }}><button style={u.btnPink} onClick={toName}>NEXT</button></div>}
  </div>);
}
