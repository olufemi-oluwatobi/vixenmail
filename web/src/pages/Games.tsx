import { useState } from 'react';
import { GameArt } from '../design/GameArt';
import { KINDS } from '../kinds';
import * as u from '../ui';

const TABS = ['All', 'Reveal', 'Numbers', 'Pick one'] as const;
export function Games() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('All'); const [q, setQ] = useState('');
  const list = Object.entries(KINDS).filter(([, k]) => (tab === 'All' || k.group === tab) && (!q.trim() || (k.name + ' ' + k.how).toLowerCase().includes(q.trim().toLowerCase())));
  return (<div style={{ ...u.page, paddingTop: 16, gap: 18 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px' }}>
      <a href="/" aria-label="Back" style={{ ...u.back, background: u.C.s }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg></a>
      <h1 style={{ margin: 0, font: `700 24px ${u.serif}` }}>Pick a game</h1>
    </div>
    <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ position: 'relative' }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8F7FA8" strokeWidth="2.5" strokeLinecap="round" style={{ position: 'absolute', left: 16, top: 15 }} aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search games" style={{ ...u.input, background: u.C.s, paddingLeft: 44, fontSize: 15 }} />
      </div>
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto' }}>{TABS.map((t) => <button key={t} onClick={() => setTab(t)} style={{ ...u.chip(tab === t), minHeight: 36, fontSize: 13, padding: '0 14px', boxShadow: 'none' }}>{t}</button>)}</div>
    </div>
    <div style={{ padding: '0 20px', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
      {list.map(([key, k]) => (<a key={key} href={'/create?kind=' + key} style={{ textDecoration: 'none', color: '#FFFFFF', background: u.C.s, borderRadius: 22, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ height: 112 }}><GameArt kind={key} h="112px" /></div>
        <div style={{ padding: '12px 14px 16px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontWeight: 800, fontSize: 15, lineHeight: 1.25 }}>{k.name}</span>
          <span style={{ fontSize: 13, lineHeight: 1.4, color: u.C.mut }}>{k.how}</span>
        </div></a>))}
      {list.length === 0 && <p style={{ ...u.lead, gridColumn: '1 / -1' }}>No game matches that.</p>}
    </div>
  </div>);
}
