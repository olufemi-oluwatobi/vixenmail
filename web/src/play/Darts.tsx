import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { GameConfig, skinOf, useSound, buzz, patternOf, Window, Btn, Avatar } from './Play';
import { place } from './aim';

type Hit = { x: number; y: number; pts: number; k: number };
const RINGS = [{ r: 0.1, pts: 50 }, { r: 0.34, pts: 25 }, { r: 0.66, pts: 10 }, { r: 1, pts: 5 }];

export function Darts({ cfg }: { cfg: GameConfig }) {
  const auto = new URLSearchParams(location.search).has('auto');
  const S = useMemo(() => skinOf(cfg), [cfg]);
  const snd = useSound(cfg);
  const c: Record<string, string> = { bg: '#14121c', accent: '#ff5fa2', text: '#fff', muted: '#bdb6cf', ...cfg.colors } as Record<string, string>;
  const D = { darts: 5, target: 120, sway: 0.42, speed: 1, ...cfg.darts };
  const img = D.image || cfg.creator.cover || cfg.photos[0];
  const [screen, setScreen] = useState<'intro' | 'play' | 'win' | 'lose'>('intro');
  const [hits, setHits] = useState<Hit[]>([]); const [flying, setFlying] = useState<Hit | null>(null);
  const [pop, setPop] = useState<{ k: number; text: string } | null>(null); const [shake, setShake] = useState(false); const [copied, setCopied] = useState(false);
  const score = hits.reduce((a, h) => a + h.pts, 0), left = D.darts - hits.length - (flying ? 1 : 0);

  // stage size and the photo placed so the chosen spot is the bullseye
  const stage = useRef<HTMLDivElement>(null); const [box, setBox] = useState({ w: 360, h: 560 }); const [nat, setNat] = useState({ w: 1000, h: 1400 });
  useEffect(() => { const el = stage.current; if (!el) return; const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight })); ro.observe(el); return () => ro.disconnect(); }, [screen]);
  useEffect(() => { const i = new Image(); i.onload = () => setNat({ w: i.naturalWidth, h: i.naturalHeight }); i.src = img; }, [img]);
  const P = place(box.w, box.h, nat.w, nat.h, D.spot, D.zoom ?? 1.4);
  const R = Math.min(box.w, box.h) * 0.42, cx = P.cx, cy = P.cy;

  // the aim drifts in a figure-eight; it gets wilder as darts run out
  const aimEl = useRef<HTMLDivElement>(null); const aim = useRef({ x: 0, y: 0 }); const t0 = useRef(performance.now());
  useEffect(() => {
    if (screen !== 'play') return; let raf = 0;
    const loop = (now: number) => {
      const t = (now - t0.current) / 1000 * D.speed, amp = R * D.sway * (1 + hits.length * 0.12);
      aim.current = { x: Math.sin(t * 1.7) * amp + Math.sin(t * 4.1) * amp * 0.18, y: Math.sin(t * 2.3 + 1) * amp * 0.8 + Math.cos(t * 3.3) * amp * 0.15 };
      if (aimEl.current) aimEl.current.style.transform = `translate(${cx + aim.current.x}px, ${cy + aim.current.y}px)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, [screen, box, hits.length, cx, cy]);

  const throwDart = () => {
    if (screen !== 'play' || flying || left <= 0) return;
    const jitter = R * 0.03, x = aim.current.x + (Math.random() - 0.5) * jitter, y = aim.current.y + (Math.random() - 0.5) * jitter;
    const d = Math.hypot(x, y) / R, pts = RINGS.find((r) => d <= r.r)?.pts ?? 0;
    const hit = { x, y, pts, k: Date.now() };
    snd.whoosh(); buzz(5); setFlying(hit);
    setTimeout(() => {
      setFlying(null); const next = [...hits, hit]; setHits(next); snd.thud(pts);
      setPop({ k: hit.k, text: pts === 50 ? 'BULLSEYE!' : pts ? `+${pts}` : 'MISS' });
      if (pts === 50) { buzz([30, 40, 80]); setShake(true); setTimeout(() => setShake(false), 450); } else buzz(pts ? 20 : [10, 30, 10]);
      const total = next.reduce((a, h) => a + h.pts, 0);
      if (next.length >= D.darts) setTimeout(() => { if (total >= D.target) { snd.win(); buzz([40, 50, 40, 50, 120]); setScreen('win'); } else { snd.lose(); setScreen('lose'); } }, 900);
    }, 300);
  };
  const start = () => { setHits([]); setFlying(null); setPop(null); t0.current = performance.now(); setScreen('play'); buzz(10); };

  // self-play for recording: throws when the aim passes near the middle
  useEffect(() => {
    if (!auto) return;
    if (screen === 'intro') { const t = setTimeout(start, 1600); return () => clearTimeout(t); }
    if (screen !== 'play' || flying || left <= 0) return;
    const t = setInterval(() => { if (Math.hypot(aim.current.x, aim.current.y) < R * (0.08 + Math.random() * 0.4)) { clearInterval(t); throwDart(); } }, 60);
    return () => clearInterval(t);
  }, [auto, screen, flying, hits.length]);

  const photo = (style: CSSProperties = {}) => <img src={img} alt="" draggable={false} style={{ position: 'absolute', left: P.left, top: P.top, width: P.width, height: P.height, maxWidth: 'none', ...style }} />;
  const wedges = Array.from({ length: 20 }, (_, i) => { const a0 = (i / 20) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / 20) * Math.PI * 2 - Math.PI / 2;
    return `M0 0 L${Math.cos(a0) * R} ${Math.sin(a0) * R} A${R} ${R} 0 0 1 ${Math.cos(a1) * R} ${Math.sin(a1) * R} Z`; });
  const ring = D.ring || c.accent;
  const dart = (key: string | number, x: number, y: number, flyingIn?: boolean) => (
    <svg key={key} width="34" height="64" viewBox="0 0 34 64" style={{ position: 'absolute', left: cx + x - 17, top: cy + y - 58, transformOrigin: '17px 58px', filter: 'drop-shadow(0 6px 6px rgba(0,0,0,.5))', animation: flyingIn ? 'vd-fly .3s cubic-bezier(.3,.6,.4,1) both' : 'vd-stick .25s cubic-bezier(.2,1.8,.4,1)' }}>
      <path d="M17 58 L15 40 L19 40 Z" fill="#d9dce3" /><rect x="14" y="20" width="6" height="21" rx="2" fill="#1a1a1f" /><rect x="14.5" y="26" width="5" height="3" fill={c.accent} />
      <path d="M17 2 L5 18 L14 20 Z" fill={c.accent} /><path d="M17 2 L29 18 L20 20 Z" fill={c.accent} opacity=".8" /><path d="M17 2 L17 21" stroke="#fff" strokeWidth="1.2" />
    </svg>);

  return (<div style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: cfg.background?.color || c.bg, color: c.text, touchAction: 'manipulation', userSelect: 'none' }}>
    <style>{`
      .vg-btn{transition:transform .18s cubic-bezier(.2,1.6,.4,1)} .vg-btn:active{transform:translateY(4px) scale(.97)}
      @keyframes vd-fly{from{transform:translate(0,${box.h * 0.6}px) scale(2.6) rotate(-12deg);opacity:.6}to{transform:none;opacity:1}}
      @keyframes vd-stick{0%{transform:scale(1.15) rotate(4deg)}100%{transform:none}}
      @keyframes vd-pop{0%{opacity:0;transform:translate(-50%,-20%) scale(.5)}25%{opacity:1;transform:translate(-50%,-60%) scale(1.15)}75%{opacity:1;transform:translate(-50%,-80%) scale(1)}100%{opacity:0;transform:translate(-50%,-110%)}}
      @keyframes vd-shake{20%{transform:translate(-8px,3px) rotate(-.8deg)}40%{transform:translate(8px,-3px) rotate(.8deg)}60%{transform:translate(-5px,1px)}80%{transform:translate(3px,0)}}
      @keyframes vd-in{from{opacity:0;transform:translateY(24px) scale(.96)}}
      @keyframes vd-pulse{50%{transform:scale(1.12)}}
      @keyframes vd-fade{to{opacity:0}}
      @keyframes vg-breathe{50%{transform:scale(1.035)}}
    `}</style>
    {cfg.background?.image && <img src={cfg.background.image} alt="" style={{ position: 'absolute', inset: -40, width: 'calc(100% + 80px)', height: 'calc(100% + 80px)', objectFit: 'cover', filter: `blur(${cfg.background?.blur ?? 18}px)` }} />}
    <div style={{ position: 'absolute', inset: 0, background: `rgba(0,0,0,${cfg.background?.dim ?? 0.4})` }} />
    <div style={{ position: 'absolute', inset: 0, background: patternOf(cfg.background?.pattern) }} />

    <div style={{ position: 'relative', height: '100%', maxWidth: 480, margin: '0 auto', display: 'flex', flexDirection: 'column', padding: 'max(14px, env(safe-area-inset-top)) 14px max(14px, env(safe-area-inset-bottom))', animation: shake ? 'vd-shake .4s' : undefined }}>

      {screen === 'intro' && (<Window S={S} c={c} title={cfg.copy?.title || 'Darts'} style={{ flex: 1, minHeight: 0, animation: 'vd-in .5s both' }}>
        <div style={{ position: 'relative', flex: 1, minHeight: 0, overflow: 'hidden', margin: S.window ? 12 : 0, borderRadius: S.window ? 4 : 22, border: S.window ? `3px solid ${c.text}` : undefined }}>
          <img src={cfg.creator.cover || img} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', animation: 'vg-breathe 7s ease-in-out infinite' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,.75), rgba(0,0,0,0) 55%)' }} />
          <div style={{ position: 'absolute', left: 18, right: 18, bottom: 16, ...S.title, color: '#fff', fontSize: 'clamp(46px, 14vw, 76px)', lineHeight: .95, textTransform: 'uppercase' }}>{cfg.copy?.title || 'Hit me'}</div>
        </div>
        <div style={{ ...(S.window ? { padding: '12px 14px 14px' } : { ...S.panel, marginTop: 12, padding: 16 }), display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Avatar cfg={cfg} S={S} c={c} /><div style={{ display: 'flex', flexDirection: 'column' }}><b style={{ ...S.hud, fontSize: 18 }}>{cfg.creator.name}</b>{cfg.creator.handle && <span style={{ color: c.muted, fontSize: 13 }}>{cfg.creator.handle}</span>}</div></div>
          <p style={{ margin: 0, color: c.muted, fontSize: 15, lineHeight: 1.35 }}>{cfg.copy?.tagline || `${D.darts} darts. Score ${D.target} to win.`}</p>
          <Btn S={S} label="PLAY" onClick={start} />
        </div>
      </Window>)}

      {(screen === 'play' || screen === 'win' || screen === 'lose') && (<>
        {/* HUD */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 10 }}>
          <Avatar cfg={cfg} S={S} c={c} size={34} />
          <div style={{ flex: 1, display: 'flex', gap: 5 }}>{Array.from({ length: D.darts }, (_, i) => <span key={i} style={{ width: 8, height: 22, borderRadius: 3, background: i < left ? c.accent : 'rgba(255,255,255,.2)', transition: 'background .2s' }} />)}</div>
          <span style={{ ...S.hud, fontSize: 22 }}>{score}<span style={{ fontSize: 14, color: c.muted }}> / {D.target}</span></span>
          <button onClick={() => snd.setMuted(!snd.muted)} aria-label={snd.muted ? 'Sound on' : 'Sound off'} style={{ width: 34, height: 34, border: 0, borderRadius: 10, background: 'rgba(0,0,0,.3)', color: '#fff', cursor: 'pointer' }}>{snd.muted ? '🔇' : '🔊'}</button>
        </div>
        {/* the board: her photo, the chosen spot under the bullseye */}
        <div ref={stage} onPointerDown={throwDart} style={{ position: 'relative', flex: 1, minHeight: 0, overflow: 'hidden', borderRadius: S.window ? 4 : 26, border: S.window ? `3px solid ${c.text}` : '2px solid rgba(255,255,255,.45)', cursor: 'crosshair', background: '#000' }}>
          {photo()}
          {cfg.watermark?.text && <div style={{ position: 'absolute', right: 12, bottom: 10, fontSize: 11, letterSpacing: '.16em', fontWeight: 800, opacity: .55 }}>{cfg.watermark.text}</div>}
          <svg width={box.w} height={box.h} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', transition: 'opacity .8s', opacity: screen === 'win' ? 0 : 1 }}>
            <g transform={`translate(${cx} ${cy})`}>
              {wedges.map((d, i) => <path key={i} d={d} fill={i % 2 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.07)'} />)}
              {RINGS.slice().reverse().map((r, i) => <circle key={i} r={r.r * R} fill="none" stroke="#fff" strokeOpacity={0.85} strokeWidth={i === 3 ? 2.5 : 1.5} />)}
              <circle r={RINGS[1].r * R} fill={ring} fillOpacity={0.12} />
              <circle r={RINGS[0].r * R} fill={ring} fillOpacity={0.55} stroke="#fff" strokeWidth={2.5} style={{ transformBox: 'fill-box', transformOrigin: 'center', animation: 'vd-pulse 1.6s ease-in-out infinite' }} />
              {RINGS.map((r, i) => <text key={i} x={r.r * R - 6} y={-6} textAnchor="end" fontSize="11" fontWeight="800" fill="#fff" opacity=".85" fontFamily="Inter, sans-serif">{r.pts}</text>)}
            </g>
          </svg>
          {hits.map((h) => dart(h.k, h.x, h.y))}
          {flying && dart('f' + flying.k, flying.x, flying.y, true)}
          {screen === 'play' && <div ref={aimEl} style={{ position: 'absolute', left: -22, top: -22, width: 44, height: 44, pointerEvents: 'none' }}>
            <svg width="44" height="44" viewBox="0 0 44 44"><circle cx="22" cy="22" r="17" fill="none" stroke="#fff" strokeWidth="2.5" /><circle cx="22" cy="22" r="17" fill="none" stroke={c.accent} strokeWidth="2.5" strokeDasharray="6 7" /><path d="M22 0v10M22 34v10M0 22h10M34 22h10" stroke="#fff" strokeWidth="2.5" /><circle cx="22" cy="22" r="2.5" fill={c.accent} /></svg></div>}
          {pop && <div key={pop.k} style={{ position: 'absolute', left: '50%', top: '22%', ...S.title, color: '#fff', fontSize: 'clamp(38px, 12vw, 60px)', whiteSpace: 'nowrap', pointerEvents: 'none', animation: 'vd-pop 1s both' }}>{pop.text}</div>}
          {screen === 'play' && hits.length === 0 && !flying && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 16, textAlign: 'center', ...S.hud, fontSize: 15, color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,.6)' }}>TAP TO THROW</div>}
          {screen === 'win' && Array.from({ length: 28 }, (_, i) => <span key={i} style={{ position: 'absolute', top: -20, left: `${(i * 37) % 100}%`, width: 8, height: 12, background: [c.accent, '#fff', '#ffd166'][i % 3], borderRadius: 2, animation: `vd-fall ${2 + (i % 6) * 0.3}s ${(i % 9) * 0.1}s ease-in forwards` }} />)}
          <style>{`@keyframes vd-fall{to{transform:translateY(120vh) rotate(540deg)}}`}</style>
        </div>
        {/* result panel slides up over the bottom */}
        {(screen === 'win' || screen === 'lose') && (<div style={{ ...S.panel, marginTop: 12, padding: 16, display: 'flex', flexDirection: 'column', gap: 12, animation: 'vd-in .45s both' }}>
          <div style={{ ...S.title, fontSize: 'clamp(34px, 10vw, 50px)', lineHeight: 1 }}>{screen === 'win' ? (cfg.copy?.win || 'Bullseye, babe.') : (cfg.copy?.lose || 'So close.')}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', ...S.hud, fontSize: 18 }}><span>SCORE</span><span>{score} / {D.target}</span></div>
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
