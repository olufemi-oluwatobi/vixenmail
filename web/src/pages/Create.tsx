import { useState } from 'react';
import { capi } from '../api';
type Q = { kind: 'pick' | 'number' | 'reveal'; prompt: string; optionsText: string; answer: string };
type P = { title: string; image_url: string; description: string; link: string; code: string; rule: 'all' | 'min' | 'each'; min: number };
const q0 = (): Q => ({ kind: 'pick', prompt: '', optionsText: '', answer: '' });
export function Create() {
  const [title, setTitle] = useState(''); const [blurb, setBlurb] = useState(''); const [cover, setCover] = useState(''); const [days, setDays] = useState(7);
  const [qs, setQs] = useState<Q[]>([q0()]);
  const [prize, setPrize] = useState<P>({ title: '', image_url: '', description: '', link: '', code: '', rule: 'all', min: 1 });
  const [note, setNote] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const setQ = (i: number, p: Partial<Q>) => setQs(qs.map((q, j) => (j === i ? { ...q, ...p } : q)));
  const publish = async () => {
    setErr(''); setBusy(true);
    const body = { title, blurb, cover_url: cover || undefined, winner_note: note, ends_at: Math.floor(Date.now() / 1000) + days * 86400,
      questions: qs.map((q) => ({ kind: q.kind, prompt: q.prompt, answer: q.answer, options: q.kind === 'pick' ? q.optionsText.split(',').map((s) => s.trim()).filter(Boolean) : undefined })),
      prizes: [{ title: prize.title, image_url: prize.image_url || undefined, description: prize.description, link: prize.link, code: prize.code, ...(prize.rule === 'each' ? { question_index: 0 } : { rule: prize.rule, min: prize.rule === 'min' ? prize.min : undefined }) }] };
    const d = await capi('/games', body);
    if (d.status === 401) { setBusy(false); location.hash = '/'; return; }
    if (!d.ok) { setBusy(false); return setErr('Fix this: ' + (d.data?.problems || [d.data?.error]).join(', ')); }
    const p = await capi(`/games/${d.data.id}/publish`, {});
    setBusy(false);
    if (p.status === 402) { const c = await capi('/billing/checkout', {}); if (c.ok) location.href = c.data.url; else setErr('Payments are not set up yet. Your game is saved as a draft.'); return; }
    if (!p.ok) return setErr('Could not publish');
    location.hash = '/dashboard?new=' + d.data.id;
  };
  return (<div className="wrap">
    <div className="pad row" style={{ paddingTop: 20 }}><a href="#/dashboard">← Back</a></div>
    <div className="pad col"><h1 style={{ fontSize: 32 }}>New game</h1><p className="muted">Set the prize first. Then the game.</p></div>
    <section className="card"><h3>1 · The prize</h3>
      <input placeholder="Prize title (e.g. Private video)" value={prize.title} onChange={(e) => setPrize({ ...prize, title: e.target.value })} />
      <input placeholder="Prize image link" value={prize.image_url} onChange={(e) => setPrize({ ...prize, image_url: e.target.value })} />
      <textarea rows={2} placeholder="What the winner gets" value={prize.description} onChange={(e) => setPrize({ ...prize, description: e.target.value })} />
      <input placeholder="Link to the prize (shown to winners only)" value={prize.link} onChange={(e) => setPrize({ ...prize, link: e.target.value })} />
      <input placeholder="Code (optional, winners only)" value={prize.code} onChange={(e) => setPrize({ ...prize, code: e.target.value })} />
      <span className="label">WHO WINS IT</span>
      <select value={prize.rule} onChange={(e) => setPrize({ ...prize, rule: e.target.value as P['rule'] })}>
        <option value="all">Everyone who gets every question right</option><option value="min">Everyone who gets at least N right</option><option value="each">Everyone who gets question 1 right</option></select>
      {prize.rule === 'min' && <input type="number" min={1} value={prize.min} onChange={(e) => setPrize({ ...prize, min: Number(e.target.value) })} />}
      <textarea rows={2} placeholder="Note to winners (shown above their prize)" value={note} onChange={(e) => setNote(e.target.value)} />
    </section>
    <section className="card"><h3>2 · The game</h3>
      <input placeholder="Game title" value={title} onChange={(e) => setTitle(e.target.value)} />
      <input placeholder="Cover image link (your best photo)" value={cover} onChange={(e) => setCover(e.target.value)} />
      <input placeholder="One line to tease fans" value={blurb} onChange={(e) => setBlurb(e.target.value)} />
      {qs.map((q, i) => (<div key={i} className="col" style={{ background: 'var(--s2)', borderRadius: 22, padding: 14 }}>
        <div className="row"><span className="tag">Q{i + 1}</span>
          <select style={{ background: 'var(--s)' }} value={q.kind} onChange={(e) => setQ(i, { kind: e.target.value as Q['kind'] })}><option value="pick">Pick one</option><option value="number">Number</option><option value="reveal">Reveal</option></select>
          {qs.length > 1 && <button className="btn ghost" style={{ width: 'auto', padding: '8px 12px' }} onClick={() => setQs(qs.filter((_, j) => j !== i))}>✕</button>}</div>
        <input style={{ background: 'var(--s)' }} placeholder="Question" value={q.prompt} onChange={(e) => setQ(i, { prompt: e.target.value })} />
        {q.kind === 'pick' && <input style={{ background: 'var(--s)' }} placeholder="Options, comma separated" value={q.optionsText} onChange={(e) => setQ(i, { optionsText: e.target.value })} />}
        <input style={{ background: 'var(--s)' }} placeholder="The right answer (hidden from fans)" value={q.answer} onChange={(e) => setQ(i, { answer: e.target.value })} />
      </div>))}
      {qs.length < 20 && <button className="btn ghost" onClick={() => setQs([...qs, q0()])}>+ ADD QUESTION</button>}
      <span className="label">RUNS FOR</span>
      <select value={days} onChange={(e) => setDays(Number(e.target.value))}>{[1, 3, 7, 14].map((d) => <option key={d} value={d}>{d} day{d > 1 ? 's' : ''}</option>)}</select>
    </section>
    {err && <div className="err" style={{ margin: '0 16px' }}>{err}</div>}
    <div className="pad"><button className="btn pink" disabled={busy} onClick={publish}>{busy ? 'PUBLISHING…' : 'PUBLISH'}</button></div>
  </div>);
}
