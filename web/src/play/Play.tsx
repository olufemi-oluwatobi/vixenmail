import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Darts } from './Darts';

/* ---------- config: one JSON per creator, served from /games/<slug>.json ---------- */
export type GameConfig = {
  game: 'match' | 'darts';
  creator: { name: string; handle?: string; avatar?: string; cover?: string; link?: string; cta?: string };
  skin?: 'photocard' | 'mac' | 'noir';
  font?: { display?: string; body?: string };
  colors?: { bg?: string; panel?: string; accent?: string; text?: string; muted?: string };
  background?: { image?: string; color?: string; blur?: number; dim?: number; pattern?: 'grid' | 'dots' | 'checker' | 'scanlines' | 'none' };
  watermark?: { text?: string; opacity?: number };
  sound?: { theme?: 'glass' | 'arcade' | 'soft'; volume?: number };
  photos: string[];
  levels?: { cols: number; rows: number; seconds: number }[];
  reveal?: { image?: string };
  prize?: { title?: string; code?: string; link?: string };
  copy?: { title?: string; tagline?: string; win?: string; lose?: string };
  credit?: string;
  darts?: { image?: string; spot?: { x: number; y: number }; zoom?: number; darts?: number; target?: number; sway?: number; wire?: string; bullText?: string;
    dart?: { preset?: 'classic' | 'cupid' | 'pin'; color?: string; scale?: number; image?: string; width?: number; ratio?: number; tip?: { x: number; y: number } } };
};

/* ---------- sound: synthesized, no files to load ---------- */
export function useSound(cfg: GameConfig) {
  const ctx = useRef<AudioContext | null>(null);
  const [muted, setMuted] = useState(false);
  const wave: OscillatorType = cfg.sound?.theme === 'arcade' ? 'square' : cfg.sound?.theme === 'soft' ? 'sine' : 'triangle';
  const vol = (cfg.sound?.volume ?? 0.6) * (cfg.sound?.theme === 'arcade' ? 0.35 : 0.6);
  const tone = (freq: number, at = 0, dur = 0.12, type: OscillatorType = wave, gain = vol) => {
    if (muted) return;
    const c = (ctx.current ??= new (window.AudioContext || (window as any).webkitAudioContext)());
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  };
  return {
    muted, setMuted,
    flip: () => tone(cfg.sound?.theme === 'arcade' ? 880 : 1320, 0, 0.05, wave, vol * 0.5),
    match: (combo: number) => { const base = 523.25 * Math.pow(2, Math.min(combo, 6) / 12); [0, 4, 7].forEach((s, i) => tone(base * Math.pow(2, s / 12), i * 0.06, 0.18)); },
    miss: () => { tone(196, 0, 0.16, 'sawtooth', vol * 0.35); tone(147, 0.08, 0.2, 'sawtooth', vol * 0.35); },
    tick: () => tone(2000, 0, 0.03, 'square', vol * 0.15),
    win: () => [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => tone(523.25 * Math.pow(2, s / 12), i * 0.08, 0.3)),
    lose: () => [7, 3, 0, -5].forEach((s, i) => tone(392 * Math.pow(2, s / 12), i * 0.16, 0.28, 'triangle')),
    whoosh: () => tone(900, 0, 0.09, 'sine', vol * 0.25),
    thud: (pts: number) => { if (!muted) { const c2 = (ctx.current ??= new (window.AudioContext || (window as any).webkitAudioContext)()); const n = c2.createBufferSource(), b = c2.createBuffer(1, c2.sampleRate * 0.08, c2.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); n.buffer = b; const g = c2.createGain(); g.gain.value = vol * 1.4; const f = c2.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800; n.connect(f).connect(g).connect(c2.destination); n.start(); }
      tone(110, 0, 0.09, 'sine', vol * 0.9); if (pts) [0, 7].forEach((s, i) => tone(392 * Math.pow(2, (s + pts / 5) / 12), 0.05 + i * 0.06, 0.16)); },
  };
}
export const buzz = (p: number | number[]) => { try { navigator.vibrate?.(p); } catch { /* not supported */ } };

/* ---------- skins ---------- */
export type Skin = { frame: CSSProperties; panel: CSSProperties; button: CSSProperties; cardBack: CSSProperties; cardFace: CSSProperties; title: CSSProperties; hud: CSSProperties; window?: boolean };
export function skinOf(cfg: GameConfig): Skin {
  const c = { bg: '#14121c', panel: 'rgba(30,26,44,.8)', accent: '#ff5fa2', text: '#fff', muted: '#bdb6cf', ...cfg.colors };
  const d = `'${cfg.font?.display || 'Anton'}', sans-serif`, b = `'${cfg.font?.body || 'Inter'}', sans-serif`;
  if (cfg.skin === 'mac') return {
    window: true,
    frame: { background: c.panel, border: `3px solid ${c.text}`, boxShadow: `8px 8px 0 rgba(0,0,0,.45)`, borderRadius: 2 },
    panel: { background: c.panel, color: c.text, border: `3px solid ${c.accent}`, borderRadius: 4, fontFamily: b },
    button: { background: c.accent, color: c.panel, border: `3px solid ${c.text}`, borderRadius: 6, boxShadow: `0 6px 0 ${c.text}`, fontFamily: d, letterSpacing: '.08em' },
    cardBack: { background: c.accent, border: `3px solid ${c.text}`, borderRadius: 6, boxShadow: `3px 3px 0 ${c.text}` },
    cardFace: { border: `3px solid ${c.text}`, borderRadius: 6 },
    title: { fontFamily: d, color: c.accent, textShadow: `3px 3px 0 ${c.text}` },
    hud: { fontFamily: d, color: c.text },
  };
  if (cfg.skin === 'noir') return {
    frame: { background: 'rgba(10,10,12,.7)', border: '1px solid rgba(255,255,255,.14)', borderRadius: 28, backdropFilter: 'blur(20px)' },
    panel: { background: 'rgba(16,16,20,.72)', color: c.text, border: '1px solid rgba(255,255,255,.12)', borderRadius: 22, backdropFilter: 'blur(18px)', fontFamily: b },
    button: { background: c.text, color: '#0b0b0d', border: 0, borderRadius: 999, fontFamily: b, fontWeight: 800, letterSpacing: '.2em' },
    cardBack: { background: 'linear-gradient(160deg,#1c1c22,#0c0c0f)', border: '1px solid rgba(255,255,255,.16)', borderRadius: 14 },
    cardFace: { borderRadius: 14 },
    title: { fontFamily: d, color: c.text, letterSpacing: '.04em' },
    hud: { fontFamily: b, color: c.muted, letterSpacing: '.18em', fontWeight: 700 },
  };
  // photocard: glossy idol-card look over the creator's photo
  return {
    frame: { background: 'transparent' },
    panel: { background: c.panel, color: c.text, border: '2px solid rgba(255,255,255,.55)', borderRadius: 18, backdropFilter: 'blur(14px)', boxShadow: '0 10px 30px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.5)', fontFamily: b },
    button: { background: `linear-gradient(180deg, ${c.accent}, color-mix(in srgb, ${c.accent} 70%, #000))`, color: '#fff', border: '2px solid rgba(255,255,255,.8)', borderRadius: 16, boxShadow: '0 6px 0 rgba(0,0,0,.3), inset 0 2px 0 rgba(255,255,255,.45)', fontFamily: d, letterSpacing: '.08em' },
    cardBack: { background: `linear-gradient(150deg, ${c.accent}, color-mix(in srgb, ${c.accent} 55%, #2b1b6e))`, border: '3px solid #fff', borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,.35)' },
    cardFace: { border: '3px solid #fff', borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,.35)' },
    title: { fontFamily: d, color: '#fff', WebkitTextStroke: '0', textShadow: `0 3px 0 ${c.accent}, 0 8px 24px rgba(0,0,0,.4)` },
    hud: { fontFamily: d, color: c.text, letterSpacing: '.06em' },
  };
}
export const patternOf = (p?: string, color = 'rgba(255,255,255,.08)') =>
  p === 'grid' ? `linear-gradient(${color} 1px, transparent 1px) 0 0/34px 34px, linear-gradient(90deg, ${color} 1px, transparent 1px) 0 0/34px 34px`
  : p === 'dots' ? `radial-gradient(rgba(0,0,0,.28) 1.2px, transparent 1.4px) 0 0/6px 6px`
  : p === 'checker' ? `conic-gradient(${color} 25%, transparent 0 50%, ${color} 0 75%, transparent 0) 0 0/28px 28px`
  : p === 'scanlines' ? `repeating-linear-gradient(0deg, ${color} 0 1px, transparent 1px 3px)` : 'none';

/* ---------- the game ---------- */
type Card = { id: number; pair: number; src: string; open: boolean; gone: boolean };
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const deal = (cfg: GameConfig, lv: number): Card[] => {
  const { cols, rows } = (cfg.levels || [{ cols: 3, rows: 4, seconds: 60 }])[lv];
  const pairs = Math.floor((cols * rows) / 2);
  const pics = Array.from({ length: pairs }, (_, i) => cfg.photos[i % cfg.photos.length]);
  return shuffle(pics.flatMap((src, pair) => [0, 1].map((k) => ({ id: pair * 2 + k, pair, src, open: false, gone: false }))));
};

export function Play({ slug }: { slug: string }) {
  const [cfg, setCfg] = useState<GameConfig | null>(null); const [err, setErr] = useState('');
  useEffect(() => {
    fetch(`/games/${encodeURIComponent(slug)}.json`).then((r) => (r.ok ? r.json() : Promise.reject())).then((c: GameConfig) => {
      // fonts from the config, images warmed before play
      const fams = [c.font?.display, c.font?.body].filter(Boolean).map((f) => `family=${encodeURIComponent(f!)}:wght@400;700;800`).join('&');
      if (fams) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?${fams}&display=swap`; document.head.appendChild(l); }
      [c.creator.cover, c.reveal?.image, ...c.photos].filter(Boolean).forEach((s) => { const i = new Image(); i.src = s!; });
      document.title = `${c.copy?.title || 'Play'} · ${c.creator.name}`;
      setCfg(c);
    }).catch(() => setErr('This game is not available.'));
  }, [slug]);
  if (err) return <div style={{ position: 'fixed', inset: 0, display: 'grid', placeItems: 'center', background: '#111', color: '#fff', fontFamily: 'Inter, sans-serif' }}>{err}</div>;
  if (!cfg) return <div style={{ position: 'fixed', inset: 0, background: '#111' }} />;
  return cfg.game === 'darts' ? <Darts cfg={cfg} /> : <Game cfg={cfg} />;
}

export function Window({ S, c, title, children, style }: { S: Skin; c: Record<string, string>; title: string; children: ReactNode; style?: CSSProperties }) {
  return S.window ? (
    <div style={{ ...S.frame, ...style, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 8px', borderBottom: `3px solid ${c.text}`, background: `repeating-linear-gradient(0deg, ${c.text} 0 1px, ${S.panel.background as string} 1px 3px)` }}>
        <span style={{ width: 14, height: 14, border: `2px solid ${c.text}`, background: S.panel.background as string }} />
        <span style={{ margin: '0 auto', padding: '0 10px', background: S.panel.background as string, color: c.text, font: `16px ${S.panel.fontFamily}` }}>{title}</span>
      </div>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', background: S.panel.background as string }}>{children}</div>
    </div>) : <div style={{ ...style, display: 'flex', flexDirection: 'column' }}>{children}</div>;
}

export function Btn({ S, label, onClick, ghost }: { S: Skin; label: string; onClick: () => void; ghost?: boolean }) {
  return (
    <button className="vg-btn" onClick={() => { buzz(10); onClick(); }} style={{ ...S.button, ...(ghost ? { background: 'transparent', color: S.panel.color as string, boxShadow: 'none' } : {}), width: '100%', padding: '16px 18px', fontSize: 20, cursor: 'pointer' }}>{label}</button>);
}

export function Avatar({ cfg, S, c, size = 44 }: { cfg: GameConfig; S: Skin; c: Record<string, string>; size?: number }) {
  return cfg.creator.avatar
    ? <img src={cfg.creator.avatar} alt="" style={{ width: size, height: size, borderRadius: S.window ? 4 : '50%', objectFit: 'cover', border: `2px solid ${S.window ? c.text : '#fff'}` }} />
    : <span style={{ width: size, height: size, borderRadius: '50%', background: c.accent, display: 'grid', placeItems: 'center', fontWeight: 900 }}>{cfg.creator.name[0]}</span>;
}

function Game({ cfg }: { cfg: GameConfig }) {
  const auto = new URLSearchParams(location.search).has('auto'); // plays itself, for recording videos
  const S = useMemo(() => skinOf(cfg), [cfg]);
  const snd = useSound(cfg);
  const c: Record<string, string> = { bg: '#14121c', accent: '#ff5fa2', text: '#fff', muted: '#bdb6cf', ...cfg.colors } as Record<string, string>;
  const levels = cfg.levels || [{ cols: 3, rows: 4, seconds: 60 }];
  const [screen, setScreen] = useState<'intro' | 'play' | 'level' | 'win' | 'lose'>('intro');
  const [lv, setLv] = useState(0); const [cards, setCards] = useState<Card[]>(() => deal(cfg, 0));
  const [picked, setPicked] = useState<number[]>([]); const [left, setLeft] = useState(levels[0].seconds);
  const [combo, setCombo] = useState(0); const [pop, setPop] = useState<{ k: number; text: string } | null>(null);
  const [shake, setShake] = useState(false); const [score, setScore] = useState(0); const [copied, setCopied] = useState(false);
  const busy = useRef(false);

  const total = cards.length / 2, found = cards.filter((x) => x.gone).length / 2;
  const progress = (lv + found / total) / levels.length;

  // timer
  useEffect(() => {
    if (screen !== 'play') return;
    const t = setInterval(() => setLeft((s) => {
      if (s <= 1) { clearInterval(t); snd.lose(); buzz([80, 60, 80]); setScreen('lose'); return 0; }
      if (s <= 6) snd.tick();
      return s - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [screen, lv]);

  const start = (n = 0) => { setLv(n); setCards(deal(cfg, n)); setPicked([]); setCombo(0); setLeft(levels[n].seconds); if (n === 0) setScore(0); setScreen('play'); buzz(10); };
  const flip = (card: Card) => {
    if (busy.current || card.open || card.gone || screen !== 'play') return;
    snd.flip(); buzz(6);
    const next = cards.map((x) => (x.id === card.id ? { ...x, open: true } : x));
    const pick = [...picked, card.id]; setCards(next); setPicked(pick);
    if (pick.length < 2) return;
    busy.current = true;
    const [a, b] = pick.map((id) => next.find((x) => x.id === id)!);
    if (a.pair === b.pair) {
      const k = combo + 1; setCombo(k); snd.match(k); buzz(k > 1 ? [20, 30, 40] : 25);
      setScore((s) => s + 100 * k + left * 2);
      setPop({ k: Date.now(), text: k > 1 ? `COMBO x${k}` : 'MATCH!' });
      setTimeout(() => {
        const after = next.map((x) => (x.pair === a.pair ? { ...x, gone: true } : x)); setCards(after); setPicked([]); busy.current = false;
        if (after.every((x) => x.gone)) {
          if (lv + 1 < levels.length) { snd.win(); setScreen('level'); }
          else { snd.win(); buzz([40, 50, 40, 50, 120]); setShake(true); setTimeout(() => setShake(false), 500); setScreen('win'); }
        }
      }, 420);
    } else {
      setCombo(0); setTimeout(() => { snd.miss(); buzz(40); setShake(true); setTimeout(() => setShake(false), 350); }, 350);
      setTimeout(() => { setCards((cs) => cs.map((x) => (pick.includes(x.id) ? { ...x, open: false } : x))); setPicked([]); busy.current = false; }, 900);
    }
  };

  // auto-play for video recording: remembers what it has seen, like a person would
  const seen = useRef<Map<number, number>>(new Map());
  useEffect(() => {
    if (!auto) return;
    if (screen === 'intro') { const t = setTimeout(() => start(0), 1800); return () => clearTimeout(t); }
    if (screen === 'level') { const t = setTimeout(() => start(lv + 1), 1800); return () => clearTimeout(t); }
    if (screen !== 'play' || busy.current) return;
    const t = setTimeout(() => {
      const live = cards.filter((x) => !x.gone && !x.open);
      if (!live.length) return;
      const open = cards.find((x) => x.open && !x.gone);
      let target: Card | undefined;
      if (open) target = live.find((x) => x.pair === open.pair && seen.current.has(x.id) && Math.random() < 0.85) || live.find((x) => !seen.current.has(x.id)) || live[0];
      else { const known = live.find((x) => live.some((y) => y.id !== x.id && y.pair === x.pair && seen.current.has(x.id) && seen.current.has(y.id))); target = known || live.find((x) => !seen.current.has(x.id)) || live[0]; }
      seen.current.set(target.id, target.pair); flip(target);
    }, 520);
    return () => clearTimeout(t);
  }, [auto, screen, cards, picked]);

  const lvCfg = levels[lv];
  const bgImg = cfg.background?.image;
  const revealSrc = cfg.reveal?.image || cfg.creator.cover || cfg.photos[0];
  const blurNow = screen === 'win' ? 0 : Math.round(26 * (1 - found / total));
  const wm = cfg.watermark?.text;
  const wmLayer = (op = cfg.watermark?.opacity ?? 0.12, size = 11): CSSProperties => ({
    position: 'absolute', inset: 0, pointerEvents: 'none', opacity: op,
    backgroundImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='140' height='70'><text x='0' y='40' transform='rotate(-24 70 35)' font-family='Arial' font-weight='800' font-size='${size}' fill='white' letter-spacing='2'>${(wm || '').replace(/[<&]/g, '')}</text></svg>`)}")`,
  });




  return (<div style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: cfg.background?.color || c.bg, color: c.text, touchAction: 'manipulation', userSelect: 'none' }}>
    <style>{`
      .vg-btn{transition:transform .18s cubic-bezier(.2,1.6,.4,1)} .vg-btn:active{transform:translateY(4px) scale(.97)}
      .vg-tap:active{scale:.95}
      @keyframes vg-in{from{opacity:0;transform:translateY(24px) scale(.96)}to{opacity:1;transform:none}}
      @keyframes vg-pop{0%{opacity:0;transform:translate(-50%,-30%) scale(.4)}25%{opacity:1;transform:translate(-50%,-50%) scale(1.15)}70%{opacity:1;transform:translate(-50%,-60%) scale(1)}100%{opacity:0;transform:translate(-50%,-90%) scale(.95)}}
      @keyframes vg-shake{20%{transform:translate(-7px,2px) rotate(-.7deg)}40%{transform:translate(7px,-2px) rotate(.7deg)}60%{transform:translate(-4px,1px)}80%{transform:translate(3px,0)}}
      @keyframes vg-breathe{50%{transform:scale(1.035)}}
      @keyframes vg-deal{from{opacity:0;translate:0 40px;rotate:-8deg;scale:.7}}
      @keyframes vg-glow{50%{box-shadow:0 0 0 4px ${c.accent}, 0 0 28px ${c.accent}}}
    `}</style>

    {/* atmosphere: blurred creator photo, dim, pattern */}
    {bgImg && <img src={bgImg} alt="" style={{ position: 'absolute', inset: -40, width: 'calc(100% + 80px)', height: 'calc(100% + 80px)', objectFit: 'cover', filter: `blur(${cfg.background?.blur ?? 18}px) saturate(1.2)`, animation: 'vg-breathe 9s ease-in-out infinite' }} />}
    <div style={{ position: 'absolute', inset: 0, background: `rgba(0,0,0,${cfg.background?.dim ?? 0.4})` }} />
    <div style={{ position: 'absolute', inset: 0, background: patternOf(cfg.background?.pattern) }} />

    <div style={{ position: 'relative', height: '100%', maxWidth: 480, margin: '0 auto', display: 'flex', flexDirection: 'column', padding: 'max(14px, env(safe-area-inset-top)) 14px max(14px, env(safe-area-inset-bottom))', animation: shake ? 'vg-shake .4s' : undefined }}>

      {screen === 'intro' && (<Window S={S} c={c} title={cfg.copy?.title || 'Match me'} style={{ flex: 1, minHeight: 0, animation: 'vg-in .5s both' }}>
        <div style={{ position: 'relative', flex: 1, minHeight: 0, overflow: 'hidden', margin: S.window ? 12 : 0, border: S.window ? `3px solid ${c.text}` : undefined, borderRadius: S.window ? 4 : 22 }}>
          <img src={cfg.creator.cover || revealSrc} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', animation: 'vg-breathe 7s ease-in-out infinite' }} />
          {!S.window && <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,.75) 0%, rgba(0,0,0,0) 55%)' }} />}
          {wm && <div style={wmLayer(0.1, 13)} />}
          {!S.window && <div style={{ position: 'absolute', left: 18, right: 18, bottom: 16 }}>
            <div style={{ ...S.title, fontSize: 'clamp(46px, 14vw, 76px)', lineHeight: .95, textTransform: 'uppercase' }}>{cfg.copy?.title || 'Match me'}</div>
          </div>}
        </div>
        <div style={{ ...(S.window ? { padding: '0 14px 14px' } : { ...S.panel, marginTop: 12, padding: 16 }), display: 'flex', flexDirection: 'column', gap: 14 }}>
          {S.window && <div style={{ ...S.title, fontSize: 'clamp(34px, 11vw, 52px)', textAlign: 'center' }}>{cfg.copy?.title || 'MATCH ME'}</div>}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Avatar cfg={cfg} S={S} c={c} />
            <div style={{ display: 'flex', flexDirection: 'column' }}><b style={{ ...S.hud, fontSize: 18 }}>{cfg.creator.name}</b>{cfg.creator.handle && <span style={{ color: c.muted, fontSize: S.window ? 18 : 13 }}>{cfg.creator.handle}</span>}</div></div>
          <p style={{ margin: 0, color: c.muted, fontSize: S.window ? 20 : 15, lineHeight: 1.35 }}>{cfg.copy?.tagline || 'Find the pairs. Every match uncovers more of me.'}</p>
          <Btn S={S} label="PLAY" onClick={() => start(0)} />
        </div>
      </Window>)}

      {(screen === 'play' || screen === 'level') && (<Window S={S} c={c} title={`LEVEL ${lv + 1}/${levels.length}`} style={{ flex: 1, minHeight: 0 }}>
        {/* HUD */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: S.window ? '10px 12px 6px' : '2px 2px 10px' }}>
          <Avatar cfg={cfg} S={S} c={c} size={34} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', ...S.hud, fontSize: 15 }}><span>{S.window ? '' : `LEVEL ${lv + 1}`}</span><span style={{ color: left <= 6 ? c.accent : undefined }}>{left}s</span></div>
            <div style={{ height: 8, borderRadius: S.window ? 0 : 8, background: S.window ? 'transparent' : 'rgba(255,255,255,.22)', border: S.window ? `2px solid ${c.text}` : undefined, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${(left / lvCfg.seconds) * 100}%`, background: left <= 6 ? '#ff3b3b' : c.accent, transition: 'width 1s linear' }} /></div>
          </div>
          <span style={{ ...S.hud, fontSize: 17, minWidth: 64, textAlign: 'right' }}>{score}</span>
          <button onClick={() => snd.setMuted(!snd.muted)} aria-label={snd.muted ? 'Sound on' : 'Sound off'} style={{ width: 34, height: 34, border: 0, borderRadius: 10, background: 'rgba(0,0,0,.25)', color: '#fff', cursor: 'pointer' }}>{snd.muted ? '🔇' : '🔊'}</button>
        </div>
        {/* board: the reveal photo sits under the cards and sharpens with each match */}
        <div style={{ position: 'relative', flex: 1, minHeight: 0, margin: S.window ? '6px 12px 12px' : 0, borderRadius: S.window ? 4 : 22, overflow: 'hidden', border: S.window ? `3px solid ${c.text}` : '2px solid rgba(255,255,255,.4)' }}>
          <img src={revealSrc} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: `blur(${blurNow}px)`, transform: `scale(${1 + blurNow / 200})`, transition: 'filter .8s, transform .8s' }} />
          <div style={{ position: 'absolute', inset: 0, padding: 10, containerType: 'size', display: 'grid', placeItems: 'center' }}>
          <div style={{ width: `min(100cqw, calc((100cqh - ${(lvCfg.rows - 1) * 8}px) * ${lvCfg.cols * 0.75 / lvCfg.rows} + ${(lvCfg.cols - 1) * 8}px))`, display: 'grid', gridTemplateColumns: `repeat(${lvCfg.cols}, 1fr)`, gap: 8, perspective: 900 }}>
            {cards.map((card, i) => (<button key={card.id + '-' + lv} onClick={() => flip(card)} aria-label={card.open ? 'Open card' : 'Hidden card'} className="vg-tap"
              style={{ position: 'relative', aspectRatio: '3 / 4', border: 0, padding: 0, background: 'transparent', cursor: 'pointer', perspective: 800, opacity: card.gone ? 0 : 1, transition: 'opacity .35s .1s', pointerEvents: card.gone ? 'none' : 'auto', animation: `vg-deal .5s ${i * 0.04}s both` }}>
              {/* the flipping part lives inside, so the deal-in animation never flattens the 3D */}
              <span style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transition: 'transform .45s cubic-bezier(.2,1.25,.4,1)', transform: card.open || card.gone ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
                <span style={{ ...S.cardBack, position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
                  {wm && <span style={wmLayer(0.22, 10)} />}
                  <span style={{ ...S.title, fontSize: 'clamp(18px, 6vw, 30px)', textShadow: S.window ? 'none' : (S.title.textShadow as string), color: S.window ? (S.panel.background as string) : '#fff' }}>{S.window ? '?' : '♥'}</span>
                </span>
                <span style={{ ...S.cardFace, position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)', overflow: 'hidden', background: '#000' }}>
                  <img src={card.src} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                </span>
              </span>
            </button>))}
          </div></div>
          {pop && <div key={pop.k} style={{ position: 'absolute', left: '50%', top: '50%', zIndex: 5, pointerEvents: 'none', ...S.title, fontSize: 'clamp(34px, 11vw, 56px)', whiteSpace: 'nowrap', animation: 'vg-pop .9s both' }}>{pop.text}</div>}
          {screen === 'level' && <div style={{ position: 'absolute', inset: 0, zIndex: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: 12, padding: 18, background: 'linear-gradient(to top, rgba(0,0,0,.7), rgba(0,0,0,0) 60%)', animation: 'vg-in .4s both' }}>
            <div style={{ ...S.title, fontSize: 'clamp(40px, 12vw, 64px)' }}>LEVEL {lv + 1} CLEAR</div>
            <div style={{ width: '100%' }}><Btn S={S} label={`LEVEL ${lv + 2}`} onClick={() => start(lv + 1)} /></div>
          </div>}
        </div>
        {!S.window && <div style={{ height: 6, marginTop: 10, borderRadius: 6, background: 'rgba(255,255,255,.2)', overflow: 'hidden' }}><div style={{ height: '100%', width: `${progress * 100}%`, background: '#fff', transition: 'width .6s' }} /></div>}
      </Window>)}

      {screen === 'win' && (<Window S={S} c={c} title="YOU WIN" style={{ flex: 1, minHeight: 0, animation: 'vg-in .5s both' }}>
        <div style={{ position: 'relative', flex: 1, minHeight: 0, overflow: 'hidden', margin: S.window ? 12 : 0, border: S.window ? `3px solid ${c.text}` : '2px solid rgba(255,255,255,.5)', borderRadius: S.window ? 4 : 22 }}>
          <img src={revealSrc} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', animation: 'vg-breathe 6s ease-in-out infinite' }} />
          {!S.window && <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,.7), rgba(0,0,0,0) 50%)' }} />}
          <div style={{ position: 'absolute', left: 18, right: 18, bottom: 14, ...S.title, fontSize: 'clamp(40px, 12vw, 66px)', lineHeight: 1, color: S.window ? '#fff' : (S.title.color as string), textShadow: S.window ? `3px 3px 0 ${c.text}` : (S.title.textShadow as string) }}>{cfg.copy?.win || 'You found me.'}</div>
          {Array.from({ length: 28 }, (_, i) => <span key={i} style={{ position: 'absolute', top: -20, left: `${(i * 37) % 100}%`, width: 8, height: 12, background: [c.accent, '#fff', '#ffd166'][i % 3], borderRadius: 2, animation: `vg-fall ${2 + (i % 6) * 0.3}s ${(i % 9) * 0.1}s ease-in forwards` }} />)}
          <style>{`@keyframes vg-fall{to{transform:translateY(120vh) rotate(540deg)}}`}</style>
        </div>
        <div style={{ ...(S.window ? { padding: '0 14px 14px' } : { ...S.panel, marginTop: 12, padding: 16 }), display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', ...S.hud, fontSize: 18 }}><span>SCORE</span><span>{score}</span></div>
          {cfg.prize?.code && <button onClick={() => { navigator.clipboard?.writeText(cfg.prize!.code!); setCopied(true); buzz(15); }} style={{ border: `2px dashed ${S.window ? c.text : '#fff'}`, background: 'transparent', color: 'inherit', borderRadius: S.window ? 4 : 14, padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', fontFamily: S.hud.fontFamily }}>
            <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}><span style={{ fontSize: 13, color: c.muted }}>{cfg.prize.title || 'Your prize'}</span><b style={{ fontSize: 22, letterSpacing: '.08em' }}>{cfg.prize.code}</b></span><span style={{ fontSize: 13 }}>{copied ? 'COPIED' : 'COPY'}</span></button>}
          {cfg.creator.link && <Btn S={S} label={(cfg.creator.cta || `See more of ${cfg.creator.name}`).toUpperCase()} onClick={() => window.open(cfg.creator.link, '_blank', 'noopener')} />}
          <Btn S={S} ghost label="PLAY AGAIN" onClick={() => start(0)} />
        </div>
      </Window>)}

      {screen === 'lose' && (<div style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center' }}>
        <Window S={S} c={c} title="Game Over" style={{ width: '100%', animation: 'vg-in .4s both', ...(S.window ? {} : { ...S.panel, padding: 18, gap: 14 }) }}>
          <div style={{ padding: S.window ? 16 : 0, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'stretch' }}>
            <div style={{ ...S.title, fontSize: 'clamp(44px, 14vw, 72px)', textAlign: 'center', lineHeight: 1 }}>{(cfg.copy?.lose || "Time's up").toUpperCase()}</div>
            <div style={{ position: 'relative', height: 170, overflow: 'hidden', borderRadius: S.window ? 4 : 16, border: S.window ? `3px solid ${c.text}` : undefined }}>
              <img src={revealSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: `blur(${blurNow}px) grayscale(.4)`, transform: 'scale(1.1)' }} />
              <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', ...S.hud, fontSize: 18, color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,.7)' }}>{Math.round(progress * 100)}% REVEALED</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', ...S.hud, fontSize: 18 }}><span>PAIRS FOUND</span><span>{found}/{total}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', ...S.hud, fontSize: 18 }}><span>SCORE</span><span>{score}</span></div>
            <Btn S={S} label="PLAY AGAIN?" onClick={() => start(0)} />
            {cfg.creator.link && <Btn S={S} ghost label={(cfg.creator.cta || 'See more').toUpperCase()} onClick={() => window.open(cfg.creator.link, '_blank', 'noopener')} />}
          </div>
        </Window>
      </div>)}

      {/* watermark + credit, bottom corner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8, fontSize: 10, letterSpacing: '.12em', color: 'rgba(255,255,255,.6)', fontFamily: 'Inter, sans-serif' }}>
        <span>{wm}</span><span>{cfg.credit || ''}</span>
      </div>
    </div>
  </div>);
}
