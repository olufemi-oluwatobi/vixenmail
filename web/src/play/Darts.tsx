import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import '@dartbot/dartboard/dartboard.js'; // <dartbot-dartboard>: real board geometry and hit detection (MIT, github.com/dartbotapp/dartboard)
import type { Dartboard } from '@dartbot/dartboard';
import { GameConfig, skinOf, useSound, buzz, patternOf, Window, Btn, Avatar } from './Play';
import { placeOnBoard } from './aim';

declare global { namespace JSX { interface IntrinsicElements { 'dartbot-dartboard': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> } } }

// Board numbers from the package: radius 225mm overall, scoring area ends at 170mm. Ring index: 0 bull, 1 outer bull, 2/4 single, 3 treble, 5 double.
const BOARD_R = 225, SCORE_R = 170;
let BULL_TEXT = 'BULLSEYE!';
const scoreOf = (sector: number, ring: number | undefined) => {
  const NUM = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  if (ring === undefined) return { pts: 0, label: 'MISS' };
  if (ring === 0) return { pts: 50, label: BULL_TEXT };
  if (ring === 1) return { pts: 25, label: 'OUTER BULL' };
  const n = NUM[sector], m = ring === 3 ? 3 : ring === 5 ? 2 : 1;
  return { pts: n * m, label: m === 3 ? `TREBLE ${n}` : m === 2 ? `DOUBLE ${n}` : `${n}` };
};
type Hit = { u: number; v: number; pts: number; label: string; k: number };

export function Darts({ cfg }: { cfg: GameConfig }) {
  const auto = new URLSearchParams(location.search).has('auto');
  const S = useMemo(() => skinOf(cfg), [cfg]);
  const snd = useSound(cfg);
  const c: Record<string, string> = { bg: '#14121c', accent: '#ff5fa2', text: '#fff', muted: '#bdb6cf', ...cfg.colors } as Record<string, string>;
  const D = { darts: 6, target: 150, sway: 1, ...cfg.darts };
  const img = D.image || cfg.creator.cover || cfg.photos[0];
  BULL_TEXT = D.bullText || 'BULLSEYE!';
  const [screen, setScreen] = useState<'intro' | 'play' | 'win' | 'lose'>('intro');
  const [hits, setHits] = useState<Hit[]>([]); const [flying, setFlying] = useState<Hit | null>(null);
  const [pop, setPop] = useState<{ k: number; text: string; big: boolean } | null>(null); const [shake, setShake] = useState(false); const [copied, setCopied] = useState(false);
  const score = hits.reduce((a, h) => a + h.pts, 0), left = D.darts - hits.length - (flying ? 1 : 0);
  const bulls = hits.filter((h) => h.pts >= 25).length;

  // layout: a square board, as big as fits, her face inside it with the nose on the bull
  const stage = useRef<HTMLDivElement>(null); const boardEl = useRef<Dartboard | null>(null);
  const [box, setBox] = useState({ w: 360, h: 560 }); const [nat, setNat] = useState({ w: 1000, h: 1400 });
  useEffect(() => { const el = stage.current; if (!el) return; const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight })); ro.observe(el); return () => ro.disconnect(); }, [screen]);
  useEffect(() => { const i = new Image(); i.onload = () => setNat({ w: i.naturalWidth, h: i.naturalHeight }); i.src = img; }, [img]);
  const size = Math.min(box.w - 6, box.h * 0.9), bx = (box.w - size) / 2, by = Math.max(4, (box.h - size) * 0.3);
  const scoreR = (size / 2) * (SCORE_R / BOARD_R);
  const face = placeOnBoard(scoreR * 2, nat.w, nat.h, D.spot, D.zoom ?? 1);

  // aim: hold to show the sight just above your thumb, release to throw
  const sight = useRef<HTMLDivElement>(null); const holding = useRef<{ x: number; y: number; t: number } | null>(null); const aimAt = useRef({ x: 0, y: 0 });
  const LIFT = 96; // the sight sits above the finger so the thumb doesn't hide the target
  useEffect(() => {
    if (screen !== 'play') return; let raf = 0;
    const loop = (now: number) => {
      const h = holding.current;
      if (h && sight.current) {
        const held = (now - h.t) / 1000, amp = (3 + Math.max(0, held - 0.9) * 14) * D.sway; // steady at first, shakier if you hold too long
        const x = h.x + Math.sin(now / 130) * amp + Math.sin(now / 57) * amp * 0.4, y = h.y - LIFT + Math.cos(now / 160) * amp + Math.sin(now / 71) * amp * 0.35;
        aimAt.current = { x, y }; sight.current.style.transform = `translate(${x - 26}px, ${y - 26}px)`; sight.current.style.opacity = '1';
      } else if (sight.current) sight.current.style.opacity = '0';
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, [screen]);
  const local = (e: React.PointerEvent) => { const r = stage.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const down = (e: React.PointerEvent) => { if (screen !== 'play' || flying || left <= 0) return; (e.target as Element).setPointerCapture?.(e.pointerId); const p = local(e); holding.current = { ...p, t: performance.now() }; buzz(4); };
  const move = (e: React.PointerEvent) => { if (holding.current) { const p = local(e); holding.current = { ...holding.current, ...p }; } };
  const up = () => { if (!holding.current) return; holding.current = null; throwAt(aimAt.current.x, aimAt.current.y); };

  const throwAt = (ax: number, ay: number) => {
    if (screen !== 'play' || flying || left <= 0) return;
    const spread = size * 0.012, x = ax + (Math.random() - 0.5) * 2 * spread, y = ay + (Math.random() - 0.5) * 2 * spread;
    const t = boardEl.current?.translatePoint(x - bx, y - by);
    const { pts, label } = t ? scoreOf(t.sector, t.ring) : { pts: 0, label: 'MISS' };
    const hit = { u: (x - bx - size / 2) / size, v: (y - by - size / 2) / size, pts, label, k: Date.now() };
    snd.whoosh(); setFlying(hit);
    setTimeout(() => {
      setFlying(null); const next = [...hits, hit]; setHits(next); snd.thud(pts);
      const big = pts >= 25 || label.startsWith('TREBLE');
      setPop({ k: hit.k, text: !pts ? 'MISS' : pts >= 25 || /^\d+$/.test(label) ? (pts >= 25 ? label : `+${pts}`) : `${label} · +${pts}`, big });
      if (pts === 50) { buzz([30, 40, 90]); setShake(true); setTimeout(() => setShake(false), 450); } else buzz(pts ? 18 : [8, 30, 8]);
      const total = next.reduce((a, h) => a + h.pts, 0);
      if (next.length >= D.darts) setTimeout(() => { if (total >= D.target) { snd.win(); buzz([40, 50, 40, 50, 120]); setScreen('win'); } else { snd.lose(); setScreen('lose'); } }, 1000);
    }, 340);
  };
  const start = () => { setHits([]); setFlying(null); setPop(null); setScreen('play'); buzz(10); };

  // self-play for recording videos
  useEffect(() => {
    if (!auto) return;
    if (screen === 'intro') { const t = setTimeout(start, 1600); return () => clearTimeout(t); }
    if (screen !== 'play' || flying || left <= 0) return;
    const t = setTimeout(() => {
      const cx = bx + size / 2, cy = by + size / 2, err = size * (0.02 + Math.random() * 0.09), a = Math.random() * Math.PI * 2;
      const tx = cx + Math.cos(a) * err, ty = cy + Math.sin(a) * err;
      holding.current = { x: tx, y: ty + LIFT, t: performance.now() };
      setTimeout(() => { holding.current = null; throwAt(tx, ty); }, 650);
    }, 700);
    return () => clearTimeout(t);
  }, [auto, screen, flying, hits.length, size]);

  // the dart: a built-in style, or the creator's own image with its tip point
  const dart = (key: string | number, x: number, y: number, flyingIn?: boolean) => {
    const s = Math.max(0.75, size / 420) * (D.dart?.scale ?? 1);
    const wrap: CSSProperties = { position: 'absolute', left: x, top: y, width: 0, height: 0, pointerEvents: 'none', animation: flyingIn ? 'vd-fly .34s cubic-bezier(.25,.6,.35,1) both' : undefined };
    const shadow = <span style={{ position: 'absolute', left: 1, top: 2, width: 10 * s, height: 5 * s, borderRadius: '50%', background: 'rgba(0,0,0,.5)', filter: 'blur(1.5px)', opacity: flyingIn ? 0 : 1 }} />;
    const stick: CSSProperties = { position: 'absolute', overflow: 'visible', animation: flyingIn ? undefined : 'vd-wobble .6s ease-out', filter: 'drop-shadow(3px 5px 3px rgba(0,0,0,.45))' };
    if (D.dart?.image) { // custom: any SVG/PNG, `tip` is where the point is (fractions of the image)
      const w = (D.dart.width ?? 64) * s, tip = D.dart.tip ?? { x: 0.08, y: 0.08 };
      return <div key={key} style={wrap}>{shadow}<img src={D.dart.image} alt="" draggable={false} style={{ ...stick, width: w, left: -tip.x * w, top: -tip.y * w * (D.dart.ratio ?? 1), transformOrigin: `${tip.x * 100}% ${tip.y * 100}%` }} /></div>;
    }
    const preset = D.dart?.preset || 'classic', col = D.dart?.color || c.accent;
    return (<div key={key} style={wrap}>{shadow}
      <svg width={70 * s} height={84 * s} viewBox="0 0 70 84" style={{ ...stick, left: -6 * s, top: -6 * s, transformOrigin: `${6 * s}px ${6 * s}px` }}>
        <defs>
          <linearGradient id="vdb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4f6f9" /><stop offset=".45" stopColor="#9aa1ad" /><stop offset=".55" stopColor="#5b616c" /><stop offset="1" stopColor="#c9ced6" /></linearGradient>
          <linearGradient id="vdf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset=".3" stopColor={col} /><stop offset="1" stopColor={col} stopOpacity=".85" /></linearGradient>
        </defs>
        {preset === 'cupid' ? <>
          <path d="M6 6 L48 60" stroke="#c99a5b" strokeWidth="3" strokeLinecap="round" />
          <path d="M6 6 L11 18 L3 16 Z M6 6 L18 11 L16 3 Z" fill="#e8e8ee" stroke="#9aa1ad" strokeWidth=".8" />
          <path d="M42 52 C38 44 30 46 33 53 C35 58 44 60 50 62 C48 56 49 48 42 52 Z" fill={col} stroke="#fff" strokeWidth="1.1" />
          <path d="M46 57 C44 50 36 50 38 57 C40 62 48 64 54 66 C52 60 53 52 46 57 Z" fill={col} stroke="#fff" strokeWidth="1.1" opacity=".85" />
        </> : preset === 'pin' ? <>
          <path d="M6 6 L22 26" stroke="#d7dbe2" strokeWidth="2" strokeLinecap="round" />
          <circle cx="28" cy="33" r="11" fill={col} stroke="#fff" strokeWidth="1.5" /><circle cx="24" cy="29" r="3.5" fill="#fff" opacity=".6" />
        </> : <>
          <path d="M6 6 L15 17" stroke="#d7dbe2" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M13 14 L30 36" stroke="url(#vdb)" strokeWidth="7.5" strokeLinecap="round" />
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${15.5 + i * 3} ${17 + i * 3.9} l4 -3`} stroke="#3b3f47" strokeWidth=".9" opacity=".7" />)}
          <path d="M30 36 L44 54" stroke="#17171b" strokeWidth="4" strokeLinecap="round" />
          <path d="M40 48 L62 50 L60 74 Z" fill="url(#vdf)" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M40 48 L44 80 L30 64 Z" fill="url(#vdf)" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" opacity=".9" />
          <path d="M40 48 L58 66" stroke="#fff" strokeWidth="1" opacity=".6" />
        </>}
      </svg>
    </div>);
  };

  const boardVars = {
    // the package paints [1]/[3] in even/odd sectors' singles, [2]/[4] in their trebles and doubles (and the two bulls); see through to her face
    '--dartbot-canvas-bg': 'transparent', '--dartbot-board-bg': 'transparent',
    '--dartbot-sector-bg-1': 'transparent', '--dartbot-sector-bg-2': 'transparent', '--dartbot-sector-bg-3': 'transparent', '--dartbot-sector-bg-4': 'transparent',
    '--dartbot-wire-color': D.wire || 'rgba(255,255,255,.55)', '--dartbot-wire-width': '0.6', '--dartbot-wire-shadow-show': '1', '--dartbot-wire-shadow-color': 'rgba(0,0,0,.35)', '--dartbot-wire-shadow-blur': '2',
    '--dartbot-number-color': 'rgba(255,255,255,.85)', '--dartbot-number-font': `${S.hud.fontFamily}`, '--dartbot-number-wire-show': '0',
  } as CSSProperties;

  return (<div style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: cfg.background?.color || c.bg, color: c.text, touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none' }}>
    <style>{`
      .vg-btn{transition:transform .18s cubic-bezier(.2,1.6,.4,1)} .vg-btn:active{transform:translateY(4px) scale(.97)}
      @keyframes vd-fly{0%{transform:translate(${box.w * 0.1}px, ${box.h * 0.55}px) scale(3.2);opacity:.5}70%{opacity:1}100%{transform:none}}
      @keyframes vd-wobble{0%{transform:rotate(7deg)}25%{transform:rotate(-5deg)}50%{transform:rotate(3deg)}75%{transform:rotate(-1.5deg)}100%{transform:none}}
      @keyframes vd-pop{0%{opacity:0;transform:translate(-50%,-10%) scale(.5)}20%{opacity:1;transform:translate(-50%,-50%) scale(1.12)}75%{opacity:1;transform:translate(-50%,-70%) scale(1)}100%{opacity:0;transform:translate(-50%,-100%)}}
      @keyframes vd-shake{20%{transform:translate(-8px,3px) rotate(-.8deg)}40%{transform:translate(8px,-3px) rotate(.8deg)}60%{transform:translate(-5px,1px)}80%{transform:translate(3px,0)}}
      @keyframes vd-in{from{opacity:0;transform:translateY(24px) scale(.96)}}
      @keyframes vg-breathe{50%{transform:scale(1.035)}}
      @keyframes vd-fall{to{transform:translateY(120vh) rotate(540deg)}}
    `}</style>
    {(cfg.background?.image || img) && <img src={cfg.background?.image || img} alt="" style={{ position: 'absolute', inset: -40, width: 'calc(100% + 80px)', height: 'calc(100% + 80px)', objectFit: 'cover', filter: `blur(${cfg.background?.blur ?? 26}px) brightness(.7)` }} />}
    <div style={{ position: 'absolute', inset: 0, background: `rgba(0,0,0,${cfg.background?.dim ?? 0.45})` }} />
    <div style={{ position: 'absolute', inset: 0, background: patternOf(cfg.background?.pattern) }} />

    <div style={{ position: 'relative', height: '100%', maxWidth: 520, margin: '0 auto', display: 'flex', flexDirection: 'column', padding: 'max(14px, env(safe-area-inset-top)) 14px max(14px, env(safe-area-inset-bottom))', animation: shake ? 'vd-shake .4s' : undefined }}>

      {screen === 'intro' && (<Window S={S} c={c} title={cfg.copy?.title || 'Darts'} style={{ flex: 1, minHeight: 0, animation: 'vd-in .5s both' }}>
        <div style={{ position: 'relative', flex: 1, minHeight: 0, overflow: 'hidden', margin: S.window ? 12 : 0, borderRadius: S.window ? 4 : 22, border: S.window ? `3px solid ${c.text}` : undefined }}>
          <img src={cfg.creator.cover || img} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', animation: 'vg-breathe 7s ease-in-out infinite' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,.78), rgba(0,0,0,0) 55%)' }} />
          <div style={{ position: 'absolute', left: 18, right: 18, bottom: 16, ...S.title, color: '#fff', fontSize: 'clamp(46px, 14vw, 76px)', lineHeight: .95, textTransform: 'uppercase' }}>{cfg.copy?.title || 'Hit my nose'}</div>
        </div>
        <div style={{ ...(S.window ? { padding: '12px 14px 14px' } : { ...S.panel, marginTop: 12, padding: 16 }), display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Avatar cfg={cfg} S={S} c={c} /><div style={{ display: 'flex', flexDirection: 'column' }}><b style={{ ...S.hud, fontSize: 18 }}>{cfg.creator.name}</b>{cfg.creator.handle && <span style={{ color: c.muted, fontSize: 13 }}>{cfg.creator.handle}</span>}</div></div>
          <p style={{ margin: 0, color: c.muted, fontSize: 15, lineHeight: 1.35 }}>{cfg.copy?.tagline || `${D.darts} darts. My nose is the bull. Score ${D.target} to win.`}</p>
          <Btn S={S} label="PLAY" onClick={start} />
        </div>
      </Window>)}

      {screen !== 'intro' && (<>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 8 }}>
          <Avatar cfg={cfg} S={S} c={c} size={34} />
          <div style={{ flex: 1, display: 'flex', gap: 4 }}>{Array.from({ length: D.darts }, (_, i) => <svg key={i} width="10" height="26" viewBox="0 0 10 26" style={{ opacity: i < left ? 1 : 0.22, transition: 'opacity .2s' }}><path d="M5 0v6" stroke="#ccc" strokeWidth="1.6" /><rect x="3" y="6" width="4" height="9" rx="1.5" fill="#aab" /><path d="M5 15 L0 26 L5 22 L10 26 Z" fill={c.accent} /></svg>)}</div>
          <span style={{ ...S.hud, fontSize: 22 }}>{score}<span style={{ fontSize: 14, color: c.muted }}> / {D.target}</span></span>
          <button onClick={() => snd.setMuted(!snd.muted)} aria-label={snd.muted ? 'Sound on' : 'Sound off'} style={{ width: 34, height: 34, border: 0, borderRadius: 10, background: 'rgba(0,0,0,.3)', color: '#fff', cursor: 'pointer' }}>{snd.muted ? '🔇' : '🔊'}</button>
        </div>

        <div ref={stage} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { holding.current = null; }}
          style={{ position: 'relative', flex: 1, minHeight: 0 }}>
          {/* the board: her face inside the scoring area, the real board drawn over it */}
          <div style={{ position: 'absolute', left: bx, top: by, width: size, height: size, borderRadius: '50%' }}>
            <div style={{ position: 'absolute', left: size / 2 - scoreR, top: size / 2 - scoreR, width: scoreR * 2, height: scoreR * 2, borderRadius: '50%', overflow: 'hidden', background: '#000', boxShadow: `0 20px 60px rgba(0,0,0,.6), 0 0 0 3px rgba(255,255,255,.9), 0 0 0 9px ${c.accent}55` }}>
              <img src={img} alt="" draggable={false} style={{ position: 'absolute', left: face.left, top: face.top, width: face.width, height: face.height, maxWidth: 'none', transition: 'filter .8s', filter: screen === 'win' ? 'none' : 'saturate(1.05)' }} />
            </div>
            <dartbot-dartboard ref={boardEl as any} style={{ ...boardVars, position: 'absolute', inset: 0, width: size, height: size, pointerEvents: 'none', transition: 'opacity .8s', opacity: screen === 'win' ? 0.25 : 1 }} />
            {cfg.watermark?.text && <span style={{ position: 'absolute', left: 0, right: 0, bottom: size / 2 - scoreR + 10, textAlign: 'center', fontSize: Math.max(9, size * 0.028), letterSpacing: '.2em', fontWeight: 800, color: 'rgba(255,255,255,.7)' }}>{cfg.watermark.text}</span>}
          </div>
          {hits.map((h) => dart(h.k, bx + size / 2 + h.u * size, by + size / 2 + h.v * size))}
          {flying && dart('f' + flying.k, bx + size / 2 + flying.u * size, by + size / 2 + flying.v * size, true)}
          <div ref={sight} style={{ position: 'absolute', left: 0, top: 0, width: 52, height: 52, opacity: 0, pointerEvents: 'none', transition: 'opacity .12s' }}>
            <svg width="52" height="52" viewBox="0 0 52 52"><circle cx="26" cy="26" r="20" fill="rgba(255,255,255,.08)" stroke="#fff" strokeWidth="2" /><circle cx="26" cy="26" r="20" fill="none" stroke={c.accent} strokeWidth="2" strokeDasharray="5 6" /><path d="M26 2v12M26 38v12M2 26h12M38 26h12" stroke="#fff" strokeWidth="2" /><circle cx="26" cy="26" r="2.6" fill="#fff" /></svg>
          </div>
          {pop && <div key={pop.k} style={{ position: 'absolute', left: '50%', top: by + size * 0.18, ...S.title, color: '#fff', fontSize: pop.big ? 'clamp(36px, 11vw, 58px)' : 'clamp(26px, 8vw, 40px)', whiteSpace: 'nowrap', pointerEvents: 'none', animation: 'vd-pop 1.1s both', zIndex: 5 }}>{pop.text}</div>}
          {screen === 'play' && hits.length === 0 && !flying && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 10, textAlign: 'center', ...S.hud, fontSize: 15, color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,.7)' }}>HOLD TO AIM · RELEASE TO THROW</div>}
          {screen === 'win' && Array.from({ length: 28 }, (_, i) => <span key={i} style={{ position: 'absolute', top: -20, left: `${(i * 37) % 100}%`, width: 8, height: 12, background: [c.accent, '#fff', '#ffd166'][i % 3], borderRadius: 2, animation: `vd-fall ${2 + (i % 6) * 0.3}s ${(i % 9) * 0.1}s ease-in forwards` }} />)}
        </div>

        {(screen === 'win' || screen === 'lose') && (<div style={{ ...S.panel, marginTop: 10, padding: 16, display: 'flex', flexDirection: 'column', gap: 12, animation: 'vd-in .45s both' }}>
          <div style={{ ...S.title, fontSize: 'clamp(34px, 10vw, 50px)', lineHeight: 1 }}>{screen === 'win' ? (cfg.copy?.win || 'Right on the nose.') : (cfg.copy?.lose || 'So close.')}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', ...S.hud, fontSize: 18 }}><span>SCORE{bulls ? ` · ${bulls} BULL${bulls > 1 ? 'S' : ''}` : ''}</span><span>{score} / {D.target}</span></div>
          {screen === 'win' && cfg.prize?.code && <button onClick={() => { navigator.clipboard?.writeText(cfg.prize!.code!); setCopied(true); buzz(15); }} style={{ border: '2px dashed currentColor', background: 'transparent', color: 'inherit', borderRadius: 14, padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', fontFamily: S.hud.fontFamily }}>
            <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}><span style={{ fontSize: 13, color: c.muted }}>{cfg.prize.title || 'Your prize'}</span><b style={{ fontSize: 22, letterSpacing: '.08em' }}>{cfg.prize.code}</b></span><span style={{ fontSize: 13 }}>{copied ? 'COPIED' : 'COPY'}</span></button>}
          {cfg.creator.link && <Btn S={S} label={(cfg.creator.cta || `See more of ${cfg.creator.name}`).toUpperCase()} onClick={() => window.open(cfg.creator.link, '_blank', 'noopener')} />}
          <Btn S={S} ghost label={screen === 'win' ? 'PLAY AGAIN' : 'TRY AGAIN'} onClick={start} />
        </div>)}
      </>)}

      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8, fontSize: 10, letterSpacing: '.12em', color: 'rgba(255,255,255,.6)', fontFamily: 'Inter, sans-serif' }}><span>{cfg.watermark?.text}</span><span>{cfg.credit || ''}</span></div>
    </div>
  </div>);
}
