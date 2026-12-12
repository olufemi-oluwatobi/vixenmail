import { useEffect, useRef, useState } from 'react';
import { GameArt } from '../design/GameArt';

// Style concept: the whole portal lives inside one holo-framed screen. Nothing scrolls.
const CSS = `
@property --a { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
.vx { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; overflow: hidden;
  background: radial-gradient(120% 70% at 50% 0%, #3a1650, #12081c 60%, #08040c); font-family: Inter, sans-serif; color: #fff; }
.vx-frame { position: relative; width: min(440px, calc(100vw - 14px)); height: calc(100dvh - 14px); max-height: 900px; border-radius: 46px; padding: 8px;
  background: conic-gradient(from var(--a), #ffb3e6, #b9f2ff, #fff1a8, #d4c2ff, #ff9ccf, #b8ffd9, #ffb3e6); animation: vx-spin 7s linear infinite;
  box-shadow: 0 30px 70px rgba(0,0,0,.65), 0 0 0 1px rgba(255,255,255,.4); }
.vx-frame::before { content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  background: linear-gradient(120deg, rgba(255,255,255,0) 30%, rgba(255,255,255,.85) 45%, rgba(255,255,255,0) 58%) 0 0/250% 100%; mix-blend-mode: overlay; animation: vx-sheen 4.5s ease-in-out infinite; }
@keyframes vx-spin { to { --a: 360deg; } }
@keyframes vx-sheen { 0% { background-position: 120% 0; } 60%, 100% { background-position: -120% 0; } }
.vx-bezel { height: 100%; border-radius: 38px; padding: 5px; background: #0b0810; box-shadow: inset 0 2px 6px rgba(0,0,0,.9); }
.vx-screen { position: relative; height: 100%; border-radius: 33px; overflow: hidden; background: #120A1A; }
.vx-screen.shake { animation: vx-shake .45s; }
@keyframes vx-shake { 20% { transform: translate(-6px, 2px) rotate(-.6deg); } 40% { transform: translate(6px, -2px) rotate(.6deg); } 60% { transform: translate(-4px, 1px); } 80% { transform: translate(3px, 0); } }
.vx-view { position: absolute; inset: 0; display: flex; flex-direction: column; opacity: 0; transform: translateY(14px) scale(.98); pointer-events: none; transition: .32s cubic-bezier(.2,1.2,.4,1); }
.vx-view.on { opacity: 1; transform: none; pointer-events: auto; }
.vx-top { position: relative; z-index: 3; display: flex; align-items: center; justify-content: space-between; padding: 16px 16px 0; }
.vx-word { font: 900 15px Inter, sans-serif; letter-spacing: .16em; background: linear-gradient(90deg, #ffb3e6, #b9f2ff, #fff1a8, #d4c2ff); -webkit-background-clip: text; color: transparent; }
.vx-glass { background: rgba(31,21,48,.55); backdrop-filter: blur(18px) saturate(1.4); -webkit-backdrop-filter: blur(18px) saturate(1.4); border: 1px solid rgba(255,79,163,.28); box-shadow: inset 0 1px 0 rgba(255,255,255,.12); }
.vx-chip { display: flex; align-items: center; gap: 8px; border-radius: 999px; padding: 4px 12px 4px 4px; font-weight: 800; font-size: 13px; }
.vx-av { width: 28px; height: 28px; border-radius: 50%; background: #FF4FA3; color: #1A0B14; display: flex; align-items: center; justify-content: center; font: 700 13px 'Libre Baskerville', serif; }
.vx-back { width: 40px; height: 40px; border-radius: 14px; border: 0; color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; }
.vx-hero { position: relative; flex: 0 0 38%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; text-align: center; }
.vx-orb { position: relative; width: 112px; height: 112px; border-radius: 50%; animation: vx-breathe 4s ease-in-out infinite; }
.vx-orb::before { content: ''; position: absolute; inset: -14px; border-radius: 50%; background: radial-gradient(circle, rgba(255,79,163,.55), transparent 70%); }
.vx-orb span { position: absolute; inset: 0; border-radius: 50%; background: linear-gradient(150deg, #FF4FA3, #9B6BFF); display: flex; align-items: center; justify-content: center; font: 700 46px 'Libre Baskerville', serif; color: #1A0B14; box-shadow: 0 0 0 4px #120A1A, 0 0 0 7px rgba(255,255,255,.35); }
@keyframes vx-breathe { 50% { transform: translateY(-5px) scale(1.03); } }
.vx-h { margin: 0; font: 700 26px/1.1 'Libre Baskerville', serif; }
.vx-h em { font-style: normal; background: linear-gradient(90deg, #ffb3e6, #d4c2ff, #b9f2ff); -webkit-background-clip: text; color: transparent; }
.vx-sub { font-size: 13px; color: #C4B5DA; }
.vx-grid { flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 10px; padding: 0 12px 12px; }
.vx-card { position: relative; border: 0; padding: 0; border-radius: 24px; overflow: hidden; display: flex; flex-direction: column; text-align: left; color: #fff; cursor: pointer; background: #1F1530;
  transition: transform .25s cubic-bezier(.2,1.6,.4,1); }
.vx-card:active { transform: scale(.94); }
.vx-art { flex: 1; min-height: 0; position: relative; overflow: hidden; }
.vx-art > * { position: absolute; inset: 0; }
.vx-lab { padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 1px; }
.vx-lab b { font-size: 14px; font-weight: 900; } .vx-lab span { font-size: 11px; color: #C4B5DA; }
.vx-badge { position: absolute; z-index: 2; left: 8px; top: 8px; border-radius: 999px; padding: 4px 9px; font-size: 10px; font-weight: 900; letter-spacing: .08em; background: #1A0B14; color: #FF4FA3; }
.vx-create { margin: 0 12px 12px; border: 0; border-radius: 20px; padding: 15px; font: 900 14px Inter, sans-serif; letter-spacing: .1em; color: #1A0B14; cursor: pointer;
  background: conic-gradient(from var(--a), #ffb3e6, #b9f2ff, #fff1a8, #d4c2ff, #ffb3e6); animation: vx-spin 7s linear infinite; box-shadow: 0 5px 0 rgba(0,0,0,.35); transition: transform .2s cubic-bezier(.2,1.6,.4,1); }
.vx-create:active, .vx-opt:active, .vx-cta:active { transform: translateY(3px) scale(.97); }
.vx-stage { position: relative; flex: 1; min-height: 0; margin: 10px 12px; border-radius: 26px; overflow: hidden; }
.vx-stage svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.vx-timer { position: absolute; z-index: 2; right: 12px; top: 12px; border-radius: 999px; padding: 6px 11px; font-weight: 900; font-size: 12px; letter-spacing: .06em; color: #FF4FA3; }
.vx-panel { margin: 0 12px 12px; border-radius: 26px; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
.vx-q { margin: 0; font: 700 21px/1.15 'Libre Baskerville', serif; }
.vx-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.vx-opt { border: 0; border-radius: 18px; min-height: 58px; padding: 0 14px; display: flex; align-items: center; gap: 10px; font: 800 15px Inter, sans-serif; color: #fff; background: rgba(43,29,64,.85); cursor: pointer; transition: transform .2s cubic-bezier(.2,1.6,.4,1); }
.vx-opt i { width: 22px; height: 22px; border-radius: 50%; box-shadow: inset 0 0 0 2px rgba(255,255,255,.25); }
.vx-opt.on { background: #FF4FA3; color: #1A0B14; box-shadow: 0 5px 0 #B8296F; }
.vx-win { position: absolute; inset: 0; z-index: 10; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; background: rgba(18,10,26,.72); backdrop-filter: blur(6px); opacity: 0; pointer-events: none; transition: .3s; }
.vx-win.on { opacity: 1; pointer-events: auto; }
.vx-win b { font: 900 52px/1 Inter, sans-serif; letter-spacing: -.02em; background: conic-gradient(from var(--a), #ffb3e6, #b9f2ff, #fff1a8, #d4c2ff, #ffb3e6); -webkit-background-clip: text; color: transparent; animation: vx-spin 3s linear infinite; }
.vx-win.on b { animation: vx-spin 3s linear infinite, vx-pop .5s cubic-bezier(.2,1.6,.4,1); }
@keyframes vx-pop { from { transform: scale(.4); } }
.vx-price { font: 900 46px/1 Inter, sans-serif; letter-spacing: -.03em; background: linear-gradient(90deg, #ffb3e6, #fff1a8, #b9f2ff); -webkit-background-clip: text; color: transparent; }
.vx-seg { display: flex; gap: 6px; } .vx-seg button { flex: 1; border: 0; border-radius: 14px; padding: 11px 0; font: 800 13px Inter, sans-serif; color: #fff; background: rgba(43,29,64,.85); cursor: pointer; }
.vx-seg button.on { background: #fff; color: #1A0B14; }
.vx-note { border-radius: 16px; padding: 12px 14px; font-size: 14px; color: #E6DCF5; background: rgba(43,29,64,.7); }
.vx-cta { border: 0; border-radius: 18px; padding: 16px; font: 900 15px Inter, sans-serif; letter-spacing: .08em; background: #FF4FA3; color: #1A0B14; box-shadow: 0 5px 0 #B8296F; cursor: pointer; transition: transform .2s cubic-bezier(.2,1.6,.4,1); }
`;

const Video = () => (<svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="200" height="140" fill="#7B2FF7" /><circle cx="170" cy="18" r="56" fill="rgba(255,255,255,.12)" /><circle cx="22" cy="130" r="40" fill="rgba(255,79,163,.35)" />
  <rect x="42" y="32" width="96" height="70" rx="14" fill="#1A0B14" stroke="#fff" strokeWidth="5" /><path d="M138 56 L164 42 L164 92 L138 78 Z" fill="#1A0B14" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
  <circle cx="64" cy="52" r="7" fill="#FF4FA3" /><rect x="78" y="48" width="40" height="8" rx="4" fill="rgba(255,255,255,.35)" />
  <path d="M82 66 L82 92 L104 79 Z" fill="#FF4FA3" /><circle cx="176" cy="112" r="9" fill="#FFD166" /></svg>);
const Pics = () => (<svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="200" height="140" fill="#2A1440" /><circle cx="30" cy="20" r="50" fill="rgba(155,107,255,.3)" /><circle cx="180" cy="130" r="46" fill="rgba(255,79,163,.28)" />
  <g transform="rotate(-10 78 74)"><rect x="40" y="36" width="76" height="80" rx="8" fill="#fff" /><rect x="48" y="44" width="60" height="50" rx="4" fill="#FF8FC4" /><circle cx="66" cy="62" r="8" fill="#FFD166" /><path d="M48 94 L70 72 L86 86 L96 78 L108 90 L108 94 Z" fill="#9B6BFF" /></g>
  <g transform="rotate(9 128 70)"><rect x="92" y="30" width="76" height="80" rx="8" fill="#fff" /><rect x="100" y="38" width="60" height="50" rx="4" fill="#C4B5DA" /><path d="M118 54 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0" fill="#1A0B14" /><text x="130" y="60" fontSize="16" fontWeight="900" textAnchor="middle" fill="#FF4FA3">?</text></g>
  <path d="M168 26 l4 9 l9 4 l-9 4 l-4 9 l-4 -9 l-9 -4 l9 -4 Z" fill="#fff" /></svg>);

export function Style() {
  const [v, setV] = useState(0); const [pick, setPick] = useState(''); const [won, setWon] = useState<null | boolean>(null); const [len, setLen] = useState('30 sec');
  const screen = useRef<HTMLDivElement>(null);
  useEffect(() => { const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); document.body.style.overflow = 'hidden'; return () => { s.remove(); document.body.style.overflow = ''; }; }, []);
  const go = (n: number) => { navigator.vibrate?.(6); setV(n); setPick(''); setWon(null); };
  const choose = (c: string, hex: string) => {
    navigator.vibrate?.(8); setPick(c);
    const hoodie = screen.current?.querySelector<SVGPathElement>('.vx-stage svg path[stroke-linejoin]'); if (hoodie) hoodie.setAttribute('fill', hex);
    setTimeout(() => { const w = c === 'Pink'; setWon(w); if (w) { navigator.vibrate?.([30, 40, 60]); screen.current?.classList.remove('shake'); void screen.current?.offsetWidth; screen.current?.classList.add('shake'); } }, 420);
  };
  const Back = () => <button className="vx-back vx-glass" aria-label="Back" onClick={() => go(0)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg></button>;
  const Chip = () => <span className="vx-chip vx-glass"><span className="vx-av">M</span>Mira</span>;
  const COLORS: [string, string][] = [['Purple', '#9B6BFF'], ['Pink', '#FF4FA3'], ['Blue', '#3B82F6'], ['Yellow', '#FFD166']];
  return (<div className="vx"><div className="vx-frame"><div className="vx-bezel"><div className="vx-screen" ref={screen}>

    <section className={'vx-view' + (v === 0 ? ' on' : '')}>
      <div className="vx-top"><span className="vx-word">VIXENMAIL</span><span className="vx-sub">♥ 2,481 fans</span></div>
      <div className="vx-hero">
        <div className="vx-orb"><span>M</span></div>
        <h1 className="vx-h">Mira's <em>world</em></h1>
        <span className="vx-sub">Play with me. Win things. Ask for anything.</span>
      </div>
      <div className="vx-grid">
        <button className="vx-card" onClick={() => go(1)}><span className="vx-badge">LIVE</span><div className="vx-art"><GameArt kind="outfit" h="100%" /></div><div className="vx-lab"><b>Guess my outfit</b><span>1 try · win a video</span></div></button>
        <button className="vx-card" onClick={() => go(1)}><div className="vx-art"><GameArt kind="card" h="100%" /></div><div className="vx-lab"><b>Pick a card</b><span>Guess the suit</span></div></button>
        <button className="vx-card" onClick={() => go(2)}><div className="vx-art"><Video /></div><div className="vx-lab"><b>Custom video</b><span>Made just for you</span></div></button>
        <button className="vx-card" onClick={() => go(2)}><div className="vx-art"><Pics /></div><div className="vx-lab"><b>Custom pics</b><span>Your idea, my camera</span></div></button>
      </div>
      <button className="vx-create" onClick={() => go(3)}>✦ CREATE A GAME</button>
    </section>

    <section className={'vx-view' + (v === 1 ? ' on' : '')}>
      <div className="vx-top"><Back /><Chip /></div>
      <div className="vx-stage"><GameArt kind="outfit" h="100%" /><span className="vx-timer vx-glass">02:14:09</span></div>
      <div className="vx-panel vx-glass">
        <h2 className="vx-q">What color is my hoodie?</h2>
        <div className="vx-opts">{COLORS.map(([c, hex]) => <button key={c} className={'vx-opt' + (pick === c ? ' on' : '')} onClick={() => choose(c, hex)}><i style={{ background: hex }} />{c}</button>)}</div>
      </div>
      <div className={'vx-win' + (won !== null ? ' on' : '')} onClick={() => go(0)}><b>{won ? 'YOU WIN' : 'MISSED'}</b><span className="vx-sub">{won ? 'Your video is unlocked' : 'Tap to try another game'}</span></div>
    </section>

    <section className={'vx-view' + (v === 2 ? ' on' : '')}>
      <div className="vx-top"><Back /><Chip /></div>
      <div className="vx-stage" style={{ flex: '0 0 34%' }}><Video /></div>
      <div className="vx-panel vx-glass" style={{ flex: 1, minHeight: 0 }}>
        <span className="vx-sub" style={{ fontWeight: 900, letterSpacing: '.14em' }}>CUSTOM FROM MIRA</span>
        <span className="vx-price">$25</span>
        <div className="vx-seg">{['30 sec', '1 min', 'Pic set'].map((x) => <button key={x} className={len === x ? 'on' : ''} onClick={() => setLen(x)}>{x}</button>)}</div>
        <div className="vx-note" style={{ flex: 1, minHeight: 0 }}>"Say happy birthday to Sam and do the wink…"</div>
        <button className="vx-cta">REQUEST IT · READY IN 48H</button>
      </div>
    </section>

    <section className={'vx-view' + (v === 3 ? ' on' : '')}>
      <div className="vx-top"><Back /><span className="vx-word">NEW GAME</span></div>
      <div className="vx-hero" style={{ flex: '0 0 22%' }}><h1 className="vx-h">Pick your <em>game</em></h1><span className="vx-sub">Fans play once. Right answers win your prize.</span></div>
      <div className="vx-grid">
        {([['outfit', 'What am I wearing', 'Fans guess the color'], ['card', 'Pick a card', 'Fans guess the suit'], ['lie', '2 truths, 1 lie', 'Fans spot the lie'], ['about', 'About me', 'How well they know you']] as const).map(([k, t, s]) =>
          <button key={k} className="vx-card"><div className="vx-art"><GameArt kind={k} h="100%" /></div><div className="vx-lab"><b>{t}</b><span>{s}</span></div></button>)}
      </div>
    </section>

  </div></div></div></div>);
}
