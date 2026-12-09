import { useEffect, useState } from 'react';
import type { ReactNode, CSSProperties } from 'react';
import { capi, link } from '../api';
import { clerk, signIn } from '../clerk';
import { Intro } from './Intro';
import { GameArt } from '../design/GameArt';
import { MediaSlot, Picked } from '../Media';
import { KINDS, kindOf, PIECES, COLORS, pollFor } from '../kinds';
import * as u from '../ui';

const DAYS = [[1, '1 day'], [3, '3 days'], [7, '1 week']] as const;
type Q = { prompt: string; options: string[]; answer: string; kind: 'pick' | 'number' | 'reveal' };
const lock = <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FF4FA3" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>;
const Head = ({ n, bg, children }: { n: number; bg: string; children: string }) => <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><span style={u.num(bg)}>{n}</span><h2 style={u.h2}>{children}</h2></div>;
const Hidden = ({ answer }: { answer: string }) => <span style={{ fontSize: 13, color: u.C.mut, display: 'flex', alignItems: 'center', gap: 6 }}>{lock}{answer ? `${answer} is hidden from fans` : 'Tap the right answer'}</span>;

/** One list: type each option, tap its circle to mark the right one. */
function Options({ q, set }: { q: Q; set: (p: Partial<Q>) => void }) {
  const edit = (j: number, v: string) => set({ options: q.options.map((x, k) => (k === j ? v : x)), answer: q.answer && q.answer === q.options[j] ? v : q.answer });
  return (<div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    {q.options.map((o, j) => { const on = !!o && q.answer === o; return (
      <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 10, background: on ? u.C.pink : u.C.s2, borderRadius: 16, padding: '4px 6px 4px 12px' }}>
        <button type="button" aria-label="Mark as the right answer" onClick={() => o && set({ answer: o })} style={{ width: 26, height: 26, borderRadius: '50%', border: on ? 0 : `2px solid ${u.C.mut}`, background: on ? u.C.ink : 'transparent', flex: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>{on && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FF4FA3" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>}</button>
        <input value={o} placeholder={`Option ${j + 1}`} onChange={(e) => edit(j, e.target.value)} style={{ ...u.input, background: 'transparent', padding: '10px 4px', color: on ? u.C.ink : u.C.white }} />
        {q.options.length > 2 && <button type="button" aria-label="Remove option" onClick={() => set({ options: q.options.filter((_, k) => k !== j), answer: on ? '' : q.answer })} style={{ width: 36, height: 36, border: 0, borderRadius: 12, background: 'transparent', color: on ? u.C.ink : u.C.mut, fontSize: 18, cursor: 'pointer', flex: 'none' }}>×</button>}
      </div>); })}
    {q.options.length < 8 && <button type="button" onClick={() => set({ options: [...q.options, ''] })} style={{ ...u.chip(false), alignSelf: 'flex-start' }}>+ Add option</button>}
    <Hidden answer={q.answer} />
  </div>);
}

const Field = ({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) => (<div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}><span style={{ fontWeight: 800, fontSize: 15 }}>{title}</span>{hint && <span style={u.small}>{hint}</span>}</span>{children}</div>);

export function Create({ kind }: { kind: string | null }) {
  const art = kindOf(kind);
  const K = KINDS[art];
  const [ready, setReady] = useState(false); const [me, setMe] = useState<{ name?: string } | null>(null);
  const [step, setStep] = useState(1);
  const [qs, setQs] = useState<Q[]>([{ prompt: K.prompt, options: K.options.length ? K.options : ['', ''], answer: '', kind: K.kind }]);
  const [prizeMedia, setPrizeMedia] = useState<Picked>(null); const [cover, setCover] = useState<Picked>(null);
  const [prize, setPrize] = useState({ title: '', link: '', code: '' }); const [extras, setExtras] = useState(false);
  const [piece, setPiece] = useState('Hoodie'); const [color, setColor] = useState('');
  const [rule, setRule] = useState<'all' | 'min'>('all'); const [min, setMin] = useState(1);
  const [note, setNote] = useState(''); const [days, setDays] = useState(3);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [done, setDone] = useState<string | null>(null);
  const setQ = (i: number, p: Partial<Q>) => setQs(qs.map((q, j) => (j === i ? { ...q, ...p } : q)));

  // Creators sign in before building, so uploads and publishing just work.
  useEffect(() => { (async () => {
    const c = await clerk();
    if (!c) return setErr('Sign-in is not available right now. Try again in a minute.');
    if (!c.session) return signIn(location.pathname + location.search).catch((e) => setErr(e.message));
    const r = await capi('/me'); if (r.ok) setMe(r.data); setReady(true);
  })(); }, []);

  const questions = (): any[] => art === 'outfit'
    ? [{ kind: 'pick', prompt: `What color is my ${piece.toLowerCase()}?`, answer: color, options: color ? pollFor(color) : [] }, ...qs.slice(1)]
    : qs;
  const next1 = () => {
    const list = questions();
    if (list.some((q) => !String(q.prompt).trim())) return setErr('Every question needs some words.');
    if (list.some((q) => q.kind === 'pick' && q.options.filter((o: string) => o.trim()).length < 2)) return setErr('Give each question at least 2 options.');
    if (list.some((q) => !q.answer)) return setErr(art === 'outfit' ? 'Pick the color you are wearing.' : 'Mark the right answer.');
    setErr(''); setStep(2); scrollTo(0, 0);
  };
  const next2 = () => { if (!prizeMedia && !prize.title.trim()) return setErr('Add the prize, a photo or video, or at least its name.'); setErr(''); setStep(3); scrollTo(0, 0); };
  const publish = async () => {
    const list = questions(); setErr(''); setBusy(true);
    const d = await capi('/games', {
      title: list[0].prompt, art, cover_url: cover?.url, winner_note: note, ends_at: Math.floor(Date.now() / 1000) + days * 86400,
      questions: list.map((q) => ({ kind: q.kind, prompt: q.prompt, answer: q.answer, options: q.kind === 'pick' ? q.options.map((o: string) => o.trim()).filter(Boolean) : undefined })),
      prizes: [{ title: prize.title.trim() || (prizeMedia?.video ? 'Private video' : 'Private photo'), image_url: prizeMedia?.url, link: prize.link, code: prize.code, rule, min: rule === 'min' ? min : undefined }],
    });
    if (!d.ok) { setBusy(false); return setErr('Check: ' + (d.data?.problems || [d.data?.error]).join(', ')); }
    const p = await capi(`/games/${d.data.id}/publish`, {});
    setBusy(false);
    if (p.status === 402) { const c = await capi('/billing/checkout', {}); if (c.ok) { location.href = c.data.url; return; } return setErr('Your 2 free games are used. Your game is saved as a draft.'); }
    if (!p.ok) return setErr('Could not publish. Try again.');
    setDone(d.data.id); scrollTo(0, 0);
  };

  const Top = ({ title, onBack }: { title: string; onBack: () => void }) => (<div style={{ position: 'sticky', top: 0, zIndex: 5, background: u.C.bg, padding: '14px 20px 12px', display: 'flex', flexDirection: 'column', gap: 12 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <button onClick={onBack} aria-label="Back" style={{ ...u.back, background: u.C.s, border: 0, cursor: 'pointer' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg></button>
      <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><span style={u.eyebrow}>STEP {step} OF 3 · {K.name.toUpperCase()}</span><span style={{ font: `700 22px ${u.serif}` }}>{title}</span></span>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>{[1, 2, 3].map((n) => <span key={n} style={{ height: 4, borderRadius: 4, background: n <= step ? u.C.pink : u.C.s2 }} />)}</div>
  </div>);
  const Bottom = ({ label, onClick }: { label: string; onClick: () => void }) => (<div style={{ position: 'sticky', bottom: 0, zIndex: 5, padding: '12px 20px 20px', background: 'linear-gradient(to top, #120A1A 70%, rgba(18,10,26,0))', display: 'flex', flexDirection: 'column', gap: 10 }}>
    {err && <div style={u.err}>{err}</div>}
    <button style={u.btnPink} disabled={busy} onClick={onClick}>{label}</button></div>);
  const body: CSSProperties = { padding: '8px 20px 24px', display: 'flex', flexDirection: 'column', gap: 28 };

  if (!ready) return (<div style={{ ...u.page, justifyContent: 'center', alignItems: 'center', padding: 24 }}>{err ? <div style={u.err}>{err}</div> : <span style={u.lead}>Signing you in…</span>}</div>);

  if (done) return (<div style={u.page}>
    <div style={{ position: 'relative', height: 220 }}>{cover && !cover.video ? <img src={cover.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <GameArt kind={art} h="220px" />}</div>
    <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 8 }}><span style={{ ...u.eyebrow, color: u.C.pink }}>IT'S LIVE</span><h1 style={{ margin: 0, font: `700 28px/1.15 ${u.serif}` }}>{questions()[0].prompt}</h1><p style={u.lead}>Share the link anywhere you post. Fans play with just a name.</p></div>
    <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <input readOnly value={link(done)} onFocus={(e) => e.target.select()} style={{ ...u.input, fontSize: 14 }} />
      <button style={u.btnPink} onClick={async () => { const url = link(done); try { if (navigator.share) await navigator.share({ url }); else await navigator.clipboard.writeText(url); } catch { /* cancelled */ } }}>SHARE YOUR GAME</button>
      <a href={'/g/' + done}><button style={u.btnGhost}>SEE WHAT FANS SEE</button></a>
      <a href="/dashboard"><button style={u.btnGhost}>MY GAMES</button></a>
    </div>
  </div>);

  if (step === 1) return (<div style={u.page}>
    {Top({ title: 'Your game', onBack: () => history.back() })}
    <div style={body}>
      <Field title="Game photo" hint={`${K.photo}. This is the first thing fans see.`}><MediaSlot value={cover} onChange={setCover} height={220} icon="photo" label="Tap to add a photo" video={false} /></Field>
      {art === 'outfit' ? <>
        <Field title="What are you guessing?"><div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{PIECES.map((p) => <button key={p} type="button" style={u.chip(piece === p)} onClick={() => setPiece(p)}>{p}</button>)}</div></Field>
        <Field title="Its real color" hint="Hidden from fans until time is up."><div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 14 }}>{COLORS.map(([n, hex]) => <button key={n} type="button" aria-label={n} onClick={() => setColor(n)} style={{ aspectRatio: '1', borderRadius: '50%', border: 0, background: hex, cursor: 'pointer', boxShadow: n === color ? `0 0 0 3px ${u.C.bg}, 0 0 0 6px ${u.C.pink}` : 'inset 0 0 0 2px rgba(255,255,255,.1)' }} />)}</div></Field>
        {color && <Field title="Fans will vote on"><div style={{ background: u.C.s, borderRadius: 22, padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={{ fontWeight: 800, fontSize: 16 }}>What color is my {piece.toLowerCase()}?</span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>{pollFor(color).map((c) => <span key={c} style={{ background: u.C.s2, borderRadius: 14, padding: 12, display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 14 }}><span style={{ width: 18, height: 18, borderRadius: '50%', background: COLORS.find((x) => x[0] === c)![1], boxShadow: 'inset 0 0 0 2px rgba(255,255,255,.15)' }} />{c}</span>)}</div>
          <Hidden answer={color} /></div></Field>}
      </> : qs.map((q, i) => (<div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 20, ...(i > 0 ? { borderTop: `1px solid ${u.C.s2}`, paddingTop: 24 } : {}) }}>
        <Field title={qs.length > 1 ? `Question ${i + 1}` : 'Your question'}><input style={u.input} value={q.prompt} placeholder="Ask fans something" onChange={(e) => setQ(i, { prompt: e.target.value })} /></Field>
        {q.kind === 'reveal' ? <Field title="The answer" hint="Fans type their guess. Hidden until time is up."><input style={u.input} placeholder="e.g. A cat" value={q.answer} onChange={(e) => setQ(i, { answer: e.target.value })} /></Field>
          : i === 0 && K.icons ? <Field title="Which one is it?" hint="Tap the right one. Hidden until time is up."><div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>{q.options.map((o, j) => <button key={o} type="button" aria-label={o} onClick={() => setQ(i, { answer: o })} style={{ height: 76, border: 0, borderRadius: 18, background: q.answer === o ? u.C.pink : u.C.white, color: j === 1 || j === 2 ? '#E11D74' : u.C.ink, fontSize: 30, boxShadow: q.answer === o ? `0 5px 0 ${u.C.pinkD}` : 'none', cursor: 'pointer' }}>{K.icons![j]}</button>)}</div><Hidden answer={q.answer} /></Field>
          : <Field title="Options" hint="Tap the circle next to the right answer."><Options q={q} set={(p) => setQ(i, p)} /></Field>}
        {i > 0 && <button type="button" style={{ ...u.chip(false), alignSelf: 'flex-start' }} onClick={() => setQs(qs.filter((_, j) => j !== i))}>Remove question</button>}
      </div>))}
      {art !== 'outfit' && qs.length < 10 && <button type="button" style={{ ...u.chip(false), alignSelf: 'flex-start' }} onClick={() => setQs([...qs, { prompt: '', options: ['', ''], answer: '', kind: 'pick' }])}>+ Add another question</button>}
    </div>
    {Bottom({ label: 'NEXT: THE PRIZE', onClick: next1 })}
  </div>);

  if (step === 2) return (<div style={u.page}>
    {Top({ title: 'The prize', onBack: () => { setErr(''); setStep(1); } })}
    <div style={body}>
      <Field title="What winners get" hint="A photo or video only winners can open."><MediaSlot value={prizeMedia} onChange={setPrizeMedia} height={240} icon="play" label="Tap to add the prize" /></Field>
      <Field title="Call it something"><input style={u.input} placeholder="e.g. Private video" value={prize.title} onChange={(e) => setPrize({ ...prize, title: e.target.value })} /></Field>
      {qs.length > 1 && art !== 'outfit' && <Field title="Who wins it"><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button type="button" style={u.chip(rule === 'all')} onClick={() => setRule('all')}>All {qs.length} right</button>{Array.from({ length: qs.length - 1 }, (_, n) => n + 1).map((n) => <button key={n} type="button" style={u.chip(rule === 'min' && min === n)} onClick={() => { setRule('min'); setMin(n); }}>{n}+ right</button>)}</div></Field>}
      <Field title="A note for winners" hint="Shows above their prize. Optional."><textarea rows={3} style={{ ...u.input, resize: 'none', lineHeight: 1.45 }} placeholder="You got it! Here's something just for you." value={note} onChange={(e) => setNote(e.target.value)} /></Field>
      {!extras ? <button type="button" onClick={() => setExtras(true)} style={{ ...u.chip(false), alignSelf: 'flex-start' }}>+ Add a discount code or link</button> : <>
        <Field title="Discount code" hint="Optional."><input style={u.input} placeholder="e.g. WINNER20" value={prize.code} onChange={(e) => setPrize({ ...prize, code: e.target.value })} /></Field>
        <Field title="Link" hint="Optional, e.g. your page."><input style={u.input} inputMode="url" placeholder="https://" value={prize.link} onChange={(e) => setPrize({ ...prize, link: e.target.value })} /></Field></>}
    </div>
    {Bottom({ label: 'NEXT: PREVIEW', onClick: next2 })}
  </div>);

  const preview = { title: questions()[0].prompt, creator_name: me?.name || 'You', cover_url: cover?.url, art, players: 0, ends_at: Math.floor(Date.now() / 1000) + days * 86400, status: 'live', questions: questions().length, prize: { title: prize.title.trim() || (prizeMedia?.video ? 'Private video' : 'Private photo'), image_url: prizeMedia?.url } };
  return (<div style={u.page}>
    {Top({ title: 'Preview and publish', onBack: () => { setErr(''); setStep(2); } })}
    <div style={{ ...body, gap: 22 }}>
      <Field title="How long it runs"><div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>{DAYS.map(([d, t]) => <button key={d} type="button" style={u.chip(days === d)} onClick={() => setDays(d)}>{t}</button>)}</div></Field>
      <Field title="What fans see first"><div style={{ borderRadius: 28, overflow: 'hidden', border: `6px solid ${u.C.s}` }}><Intro g={preview} preview /></div></Field>
      {!me?.name && <span style={u.small}>Fans will see "You" as your name until you set it in My games.</span>}
    </div>
    {Bottom({ label: busy ? 'PUBLISHING…' : 'PUBLISH GAME', onClick: publish })}
  </div>);
}
