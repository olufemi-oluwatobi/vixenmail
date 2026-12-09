import { useState } from 'react';
import { capi, link } from '../api';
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

export function Create() {
  const art = kindOf(new URLSearchParams(location.hash.split('?')[1]).get('kind'));
  const K = KINDS[art];
  const [qs, setQs] = useState<Q[]>([{ prompt: K.prompt, options: K.options.length ? K.options : ['', ''], answer: '', kind: K.kind }]);
  const [prizeMedia, setPrizeMedia] = useState<Picked>(null); const [cover, setCover] = useState<Picked>(null);
  const [prize, setPrize] = useState({ title: '', link: '', code: '' }); const [extras, setExtras] = useState(false);
  const [piece, setPiece] = useState('Hoodie'); const [color, setColor] = useState('');
  const [rule, setRule] = useState<'all' | 'min'>('all'); const [min, setMin] = useState(1);
  const [note, setNote] = useState(''); const [days, setDays] = useState(3);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [done, setDone] = useState<string | null>(null);
  const setQ = (i: number, p: Partial<Q>) => setQs(qs.map((q, j) => (j === i ? { ...q, ...p } : q)));

  const questions = () => art === 'outfit'
    ? [{ kind: 'pick', prompt: `What color is my ${piece.toLowerCase()}?`, answer: color, options: color ? pollFor(color) : [] }, ...qs.slice(1)]
    : qs;
  const publish = async () => {
    const list = questions();
    if (!prizeMedia && !prize.title.trim()) return setErr('Add the prize first.');
    if (list.some((q: any) => !q.answer)) return setErr(art === 'outfit' ? 'Pick the color you are wearing.' : 'Mark the right answer for every question.');
    setErr(''); setBusy(true);
    const d = await capi('/games', {
      title: list[0].prompt, art, cover_url: cover?.url, winner_note: note, ends_at: Math.floor(Date.now() / 1000) + days * 86400,
      questions: list.map((q: any) => ({ kind: q.kind, prompt: q.prompt, answer: q.answer, options: q.kind === 'pick' ? q.options.map((o: string) => o.trim()).filter(Boolean) : undefined })),
      prizes: [{ title: prize.title.trim() || (prizeMedia?.video ? 'Video' : 'Photo'), image_url: prizeMedia?.url, link: prize.link, code: prize.code, rule, min: rule === 'min' ? min : undefined }],
    });
    if (d.status === 401) { setBusy(false); location.hash = '/dashboard'; return; }
    if (!d.ok) { setBusy(false); return setErr('Check: ' + (d.data?.problems || [d.data?.error]).join(', ')); }
    const p = await capi(`/games/${d.data.id}/publish`, {});
    setBusy(false);
    if (p.status === 402) { const c = await capi('/billing/checkout', {}); if (c.ok) { location.href = c.data.url; return; } return setErr('Your 2 free games are used. Your game is saved as a draft.'); }
    if (!p.ok) return setErr('Could not publish. Try again.');
    setDone(d.data.id);
  };

  if (done) return (<div style={u.page}>
    <div style={{ position: 'relative', height: 230 }}><GameArt kind={art} h="230px" /></div>
    <section style={u.section}>
      <h2 style={{ ...u.h2, font: `700 24px ${u.serif}` }}>Your game is live</h2>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ width: 72, height: 72, borderRadius: 18, overflow: 'hidden', flex: 'none' }}>{cover && !cover.video ? <img src={cover.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <GameArt kind={art} h="72px" />}</span>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><span style={{ fontWeight: 800, fontSize: 16 }}>{questions()[0].prompt}</span><span style={u.small}>{DAYS.find((d) => d[0] === days)?.[1]}</span><a href={'#/g/' + done} style={{ fontWeight: 800, fontSize: 14 }}>See what fans see</a></span>
      </div>
      <button style={u.btnPink} onClick={async () => { const url = link(done); try { if (navigator.share) await navigator.share({ url }); else await navigator.clipboard.writeText(url); } catch { /* cancelled */ } }}>SHARE YOUR GAME</button>
      <a href="#/dashboard"><button style={u.btnGhost}>MY GAMES</button></a>
    </section>
  </div>);

  return (<div style={u.page}>
    <div style={{ position: 'relative', height: 200 }}>
      <GameArt kind={art} h="200px" />
      <a href="#/games" aria-label="Back" style={{ ...u.back, position: 'absolute', left: 20, top: 20 }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg></a>
    </div>
    <div style={{ padding: '4px 20px 0', display: 'flex', flexDirection: 'column', gap: 6 }}>
      <h1 style={{ margin: 0, font: `700 28px/1.15 ${u.serif}` }}>{K.name}</h1>
      <p style={u.lead}>Set the prize first. Then the game.</p>
    </div>

    <section style={u.section}>
      <Head n={1} bg={u.C.pink}>The prize</Head>
      <MediaSlot value={prizeMedia} onChange={setPrizeMedia} height={168} icon="play" label="Add the prize video or photo" />
      <input style={u.input} placeholder="Name it (e.g. Private video)" value={prize.title} onChange={(e) => setPrize({ ...prize, title: e.target.value })} />
      <p style={{ margin: 0, ...u.small }}>{K.hint}</p>
      {!extras ? <button type="button" onClick={() => setExtras(true)} style={{ ...u.chip(false), alignSelf: 'flex-start' }}>+ Add a code or link</button> : <>
        <input style={u.input} placeholder="Code for winners (e.g. 20% off)" value={prize.code} onChange={(e) => setPrize({ ...prize, code: e.target.value })} />
        <input style={u.input} placeholder="Link for winners (e.g. your post)" value={prize.link} onChange={(e) => setPrize({ ...prize, link: e.target.value })} />
      </>}
      <textarea rows={2} style={{ ...u.input, resize: 'none' }} placeholder="Note to winners (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
    </section>

    <section style={u.section}>
      <Head n={2} bg={u.C.vio}>The game</Head>
      <MediaSlot value={cover} onChange={setCover} height={190} icon="photo" label={K.photo} video={false} />
      {art === 'outfit' ? <>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><span style={u.label}>Which piece</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{PIECES.map((p) => <button key={p} type="button" style={u.chip(piece === p)} onClick={() => setPiece(p)}>{p}</button>)}</div></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><span style={u.label}>Its color</span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 12 }}>{COLORS.map(([n, hex]) => <button key={n} type="button" aria-label={n} onClick={() => setColor(n)} style={{ aspectRatio: '1', borderRadius: '50%', border: 0, background: hex, cursor: 'pointer', boxShadow: n === color ? `0 0 0 3px ${u.C.s}, 0 0 0 6px ${u.C.pink}` : 'inset 0 0 0 2px rgba(255,255,255,.08)' }} />)}</div></div>
        {color && <div style={{ background: u.C.s2, borderRadius: 22, padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={u.eyebrow}>FANS WILL SEE</span><span style={{ fontWeight: 800, fontSize: 16 }}>What color is my {piece.toLowerCase()}?</span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>{pollFor(color).map((c) => <span key={c} style={{ background: u.C.s, borderRadius: 14, padding: '12px', display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 14 }}><span style={{ width: 18, height: 18, borderRadius: '50%', background: COLORS.find((x) => x[0] === c)![1], boxShadow: 'inset 0 0 0 2px rgba(255,255,255,.15)' }} />{c}</span>)}</div>
          <Hidden answer={color} /></div>}
      </> : qs.map((q, i) => (<div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 12, ...(i > 0 ? { borderTop: `1px solid ${u.C.s2}`, paddingTop: 16 } : {}) }}>
        <label style={u.label}>{qs.length > 1 ? `Question ${i + 1}` : 'Question'}<input style={u.input} value={q.prompt} placeholder="Ask fans something" onChange={(e) => setQ(i, { prompt: e.target.value })} /></label>
        {q.kind === 'reveal' ? <label style={u.label}>The answer<input style={u.input} placeholder="Fans type their guess" value={q.answer} onChange={(e) => setQ(i, { answer: e.target.value })} /><Hidden answer={q.answer} /></label>
          : i === 0 && K.icons ? <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><span style={u.label}>Tap the right one</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>{q.options.map((o, j) => <button key={o} type="button" aria-label={o} onClick={() => setQ(i, { answer: o })} style={{ height: 72, border: 0, borderRadius: 18, background: q.answer === o ? u.C.pink : u.C.white, color: j === 1 || j === 2 ? '#E11D74' : u.C.ink, fontSize: 30, boxShadow: q.answer === o ? `0 5px 0 ${u.C.pinkD}` : 'none', cursor: 'pointer' }}>{K.icons![j]}</button>)}</div><Hidden answer={q.answer} /></div>
          : <><span style={u.label}>Options</span><Options q={q} set={(p) => setQ(i, p)} /></>}
        {i > 0 && <button type="button" style={{ ...u.chip(false), alignSelf: 'flex-start' }} onClick={() => setQs(qs.filter((_, j) => j !== i))}>Remove question</button>}
      </div>))}
      {art !== 'outfit' && qs.length < 10 && <button type="button" style={{ ...u.btnGhost, padding: 14, fontSize: 14 }} onClick={() => setQs([...qs, { prompt: '', options: ['', ''], answer: '', kind: 'pick' }])}>+ ADD A QUESTION</button>}
      {qs.length > 1 && <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><span style={u.label}>Who wins the prize</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button type="button" style={u.chip(rule === 'all')} onClick={() => setRule('all')}>All right</button>{Array.from({ length: qs.length - 1 }, (_, n) => n + 1).map((n) => <button key={n} type="button" style={u.chip(rule === 'min' && min === n)} onClick={() => { setRule('min'); setMin(n); }}>{n}+ right</button>)}</div></div>}
    </section>

    <section style={u.section}>
      <Head n={3} bg={u.C.white}>How long it runs</Head>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>{DAYS.map(([d, t]) => <button key={d} type="button" style={u.chip(days === d)} onClick={() => setDays(d)}>{t}</button>)}</div>
    </section>

    {err && <div style={{ ...u.err, margin: '0 16px' }}>{err}</div>}
    <div style={{ padding: '0 20px' }}><button style={u.btnPink} disabled={busy} onClick={publish}>{busy ? 'PUBLISHING…' : 'PUBLISH GAME'}</button></div>
  </div>);
}
