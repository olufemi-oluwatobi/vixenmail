import { useState } from 'react';
import { capi, link } from '../api';
import { GameArt } from '../design/GameArt';
import { KINDS, kindOf } from '../kinds';
import * as u from '../ui';

const DAYS = [[1, '1 day'], [3, '3 days'], [7, '1 week'], [14, '2 weeks']] as const;
type Q = { prompt: string; options: string[]; answer: string; kind: 'pick' | 'number' | 'reveal' };

export function Create() {
  const art = kindOf(new URLSearchParams(location.hash.split('?')[1]).get('kind'));
  const K = KINDS[art];
  const [qs, setQs] = useState<Q[]>([{ prompt: K.prompt, options: K.options, answer: '', kind: K.kind }]);
  const [prize, setPrize] = useState({ title: '', image_url: '', description: '', link: '', code: '' });
  const [rule, setRule] = useState<'all' | 'min'>('all'); const [min, setMin] = useState(1);
  const [cover, setCover] = useState(''); const [note, setNote] = useState(''); const [days, setDays] = useState(7);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [done, setDone] = useState<string | null>(null);
  const setQ = (i: number, p: Partial<Q>) => setQs(qs.map((q, j) => (j === i ? { ...q, ...p } : q)));

  const publish = async () => {
    setErr(''); setBusy(true);
    const body = {
      title: qs[0].prompt, art, cover_url: cover || undefined, winner_note: note, ends_at: Math.floor(Date.now() / 1000) + days * 86400,
      questions: qs.map((q) => ({ kind: q.kind, prompt: q.prompt, answer: q.answer, options: q.kind === 'pick' ? q.options.map((o) => o.trim()).filter(Boolean) : undefined })),
      prizes: [{ ...prize, title: prize.title || 'Prize', rule, min: rule === 'min' ? min : undefined }],
    };
    const d = await capi('/games', body);
    if (d.status === 401) { setBusy(false); location.hash = '/dashboard'; return; }
    if (!d.ok) { setBusy(false); return setErr('Check: ' + (d.data?.problems || [d.data?.error]).join(', ')); }
    const p = await capi(`/games/${d.data.id}/publish`, {});
    setBusy(false);
    if (p.status === 402) { const c = await capi('/billing/checkout', {}); if (c.ok) { location.href = c.data.url; return; } return setErr('Your 2 free games are used. Payments are not open yet; the game is saved as a draft.'); }
    if (!p.ok) return setErr('Could not publish. Try again.');
    setDone(d.data.id);
  };

  const Num = ({ n, bg }: { n: number; bg: string }) => <span style={u.num(bg)}>{n}</span>;
  const lock = <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FF4FA3" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>;

  if (done) return (<div style={u.page}>
    <div style={{ position: 'relative', height: 230 }}><GameArt kind={art} h="230px" /></div>
    <section style={u.section}>
      <h2 style={u.h2}>Your game is ready</h2>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ width: 84, height: 84, borderRadius: 20, overflow: 'hidden', flex: 'none' }}><GameArt kind={art} h="84px" /></span>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><span style={{ fontWeight: 800, fontSize: 16 }}>{qs[0].prompt}</span><span style={u.small}>{qs.length} question{qs.length > 1 ? 's' : ''} · {DAYS.find((d) => d[0] === days)?.[1]}</span><a href={'#/g/' + done} style={{ fontWeight: 800, fontSize: 14 }}>Open preview</a></span>
      </div>
      <div style={{ display: 'flex', gap: 8 }}><input readOnly value={link(done)} style={{ ...u.input, fontSize: 13 }} onFocus={(e) => e.target.select()} /><button style={{ ...u.btnPink, width: 'auto', padding: '0 18px' }} onClick={() => navigator.clipboard?.writeText(link(done))}>Copy</button></div>
      <a href="#/dashboard"><button style={u.btnGhost}>MY GAMES</button></a>
    </section>
  </div>);

  return (<div style={u.page}>
    <div style={{ position: 'relative', height: 230 }}>
      <GameArt kind={art} h="230px" />
      <a href="#/games" aria-label="Back" style={{ ...u.back, position: 'absolute', left: 20, top: 20 }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg></a>
    </div>
    <div style={{ padding: '4px 20px 0', display: 'flex', flexDirection: 'column', gap: 6 }}>
      <h1 style={u.h1}>{K.name}</h1>
      <p style={u.lead}>Set the prize first. Then the game.</p>
    </div>

    <section style={u.section}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Num n={1} bg={u.C.pink} /><h2 style={u.h2}>The prize</h2></div>
      <div style={{ height: 168, borderRadius: 22, background: u.C.s2, overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, color: u.C.mut, fontSize: 14, fontWeight: 600 }}>
        {prize.image_url ? <img src={prize.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <><span style={{ width: 56, height: 56, borderRadius: '50%', background: u.C.pink, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="26" height="26" viewBox="0 0 24 24" fill="#1A0B14" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg></span>Add the prize image link below</>}
      </div>
      <input style={u.input} placeholder="Prize name (e.g. Private video)" value={prize.title} onChange={(e) => setPrize({ ...prize, title: e.target.value })} />
      <input style={u.input} placeholder="Prize image link" value={prize.image_url} onChange={(e) => setPrize({ ...prize, image_url: e.target.value })} />
      <input style={u.input} placeholder="Link to the prize (winners only)" value={prize.link} onChange={(e) => setPrize({ ...prize, link: e.target.value })} />
      <input style={u.input} placeholder="Code (optional, winners only)" value={prize.code} onChange={(e) => setPrize({ ...prize, code: e.target.value })} />
      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: u.C.mut }}>{K.hint}</p>
      {qs.length > 1 && <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={u.label}>Who wins</span>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}><button style={u.chip(rule === 'all')} onClick={() => setRule('all')}>All right</button><button style={u.chip(rule === 'min')} onClick={() => setRule('min')}>At least {min} right</button></div>
        {rule === 'min' && <input type="number" min={1} max={qs.length} style={u.input} value={min} onChange={(e) => setMin(Number(e.target.value))} />}
      </div>}
      <label style={u.label}>Note to winners<textarea rows={2} style={u.input} placeholder="You nailed it! Here's your video." value={note} onChange={(e) => setNote(e.target.value)} /></label>
    </section>

    <section style={u.section}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Num n={2} bg={u.C.vio} /><h2 style={u.h2}>The game</h2></div>
      <div style={{ height: 190, borderRadius: 22, background: u.C.s2, overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, color: u.C.mut, fontSize: 14, fontWeight: 600 }}>
        {cover ? <img src={cover} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#9B6BFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></svg>{K.photo}</>}
      </div>
      <input style={u.input} placeholder="Photo link (shown on the game page)" value={cover} onChange={(e) => setCover(e.target.value)} />
      {qs.map((q, i) => (<div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 12, ...(qs.length > 1 ? { background: u.C.s2, borderRadius: 22, padding: 14 } : {}) }}>
        <label style={u.label}>{qs.length > 1 ? `Question ${i + 1}` : 'Question'}<input style={{ ...u.input, ...(qs.length > 1 ? { background: u.C.s } : {}) }} value={q.prompt} onChange={(e) => setQ(i, { prompt: e.target.value })} /></label>
        {q.kind === 'pick' ? <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={u.label}>{K.icons && i === 0 ? 'Options · tap the right one' : 'Options, then tap the right one below'}</span>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${q.options.length > 4 ? 3 : Math.max(2, q.options.length)}, minmax(0, 1fr))`, gap: 8 }}>
            {q.options.map((o, j) => K.icons && i === 0 && K.icons.length === q.options.length
              ? <button key={j} style={{ height: 76, border: 0, borderRadius: 18, background: q.answer === o ? u.C.pink : u.C.white, color: j === 1 || j === 2 ? '#E11D74' : u.C.ink, fontSize: 30, boxShadow: q.answer === o ? `0 5px 0 ${u.C.pinkD}` : 'none', cursor: 'pointer' }} onClick={() => setQ(i, { answer: o })} aria-label={o}>{K.icons[j]}</button>
              : <input key={j} style={{ ...u.input, padding: 12, textAlign: 'center', fontSize: 15 }} placeholder={`Option ${j + 1}`} value={o} onChange={(e) => setQ(i, { options: q.options.map((x, k) => (k === j ? e.target.value : x)), answer: q.answer === o ? e.target.value : q.answer })} />)}
          </div>
          {!K.icons || i > 0 ? <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{q.options.filter(Boolean).map((o) => <button key={o} style={{ ...u.chip(q.answer === o), height: 36, fontSize: 13 }} onClick={() => setQ(i, { answer: o })}>{o}</button>)}<button style={{ ...u.chip(false), height: 36, fontSize: 13 }} onClick={() => setQ(i, { options: [...q.options, ''] })}>+ option</button></div> : null}
          <span style={{ fontSize: 13, color: u.C.mut, display: 'flex', alignItems: 'center', gap: 6 }}>{lock}{q.answer ? `${q.answer} is hidden from fans` : 'Tap the right answer'}</span>
        </div> : <label style={u.label}>The answer<input style={u.input} placeholder="Hidden from fans" value={q.answer} onChange={(e) => setQ(i, { answer: e.target.value })} /><span style={{ fontWeight: 400, display: 'flex', alignItems: 'center', gap: 6 }}>{lock}Hidden from fans until time is up</span></label>}
        {qs.length > 1 && <button style={{ ...u.btnGhost, background: u.C.s, padding: 12, fontSize: 13 }} onClick={() => setQs(qs.filter((_, j) => j !== i))}>REMOVE QUESTION</button>}
      </div>))}
      {qs.length < 10 && <button style={u.btnGhost} onClick={() => setQs([...qs, { prompt: '', options: ['', ''], answer: '', kind: 'pick' }])}>+ ADD A QUESTION</button>}
    </section>

    <section style={u.section}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Num n={3} bg={u.C.white} /><h2 style={u.h2}>How long it runs</h2></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>{DAYS.map(([d, t]) => <button key={d} style={u.chip(days === d)} onClick={() => setDays(d)}>{t}</button>)}</div>
    </section>

    {err && <div style={{ ...u.err, margin: '0 16px' }}>{err}</div>}
    <div style={{ padding: '0 20px' }}><button style={u.btnPink} disabled={busy} onClick={publish}>{busy ? 'PUBLISHING…' : 'PUBLISH GAME'}</button></div>
  </div>);
}
