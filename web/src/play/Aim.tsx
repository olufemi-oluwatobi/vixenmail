import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import '@dartbot/dartboard/dartboard.js';
import { placeOnBoard } from './aim';

/** Internal tool: put the bullseye on her nose. Tap the nose, drag to fine-tune, zoom so her face fills the board, copy the JSON. */
export function Aim() {
  const [url, setUrl] = useState(new URLSearchParams(location.search).get('img') || '');
  const q = new URLSearchParams(location.search);
  const [spot, setSpot] = useState({ x: +(q.get('x') ?? 0.5), y: +(q.get('y') ?? 0.4) }); const [zoom, setZoom] = useState(+(q.get('z') ?? 1.6));
  const [nat, setNat] = useState({ w: 1000, h: 1400 }); const [copied, setCopied] = useState(false);
  const wrap = useRef<HTMLDivElement>(null); const [size, setSize] = useState(340);
  const drag = useRef<{ x: number; y: number; s: { x: number; y: number }; moved: boolean } | null>(null);
  useEffect(() => { const el = wrap.current; if (!el) return; const ro = new ResizeObserver(() => setSize(el.clientWidth)); ro.observe(el); return () => ro.disconnect(); }, []);
  useEffect(() => { if (!url) return; const i = new Image(); i.onload = () => setNat({ w: i.naturalWidth, h: i.naturalHeight }); i.src = url; }, [url]);
  const scoreR = (size / 2) * (170 / 225), F = placeOnBoard(scoreR * 2, nat.w, nat.h, spot, zoom);
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const down = (e: React.PointerEvent) => { (e.target as Element).setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, s: spot, moved: false }; };
  const move = (e: React.PointerEvent) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 4) d.moved = true;
    if (d.moved) setSpot({ x: clamp(d.s.x - dx / F.width), y: clamp(d.s.y - dy / F.height) }); };
  const up = (e: React.PointerEvent) => { const d = drag.current; drag.current = null; if (!d || d.moved) return;
    const r = wrap.current!.getBoundingClientRect(), ox = size / 2 - scoreR; // tap: that point becomes the bull
    setSpot({ x: clamp((e.clientX - r.left - ox - F.left) / F.width), y: clamp((e.clientY - r.top - ox - F.top) / F.height) }); };
  const out = JSON.stringify({ image: url, spot: { x: +spot.x.toFixed(3), y: +spot.y.toFixed(3) }, zoom: +zoom.toFixed(2) });
  const field: CSSProperties = { background: '#1d1b24', border: '1px solid #333', borderRadius: 12, padding: '12px 14px', color: '#fff', font: '14px Inter, sans-serif', width: '100%', boxSizing: 'border-box' };
  return (<div style={{ minHeight: '100vh', background: '#0f0e13', color: '#fff', fontFamily: 'Inter, sans-serif', display: 'flex', justifyContent: 'center' }}>
    <div style={{ width: '100%', maxWidth: 480, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <b style={{ fontSize: 18 }}>Put the bull on her nose</b>
      <span style={{ fontSize: 13, color: '#aaa' }}>Paste her photo link. Tap her nose. Drag to fine-tune, zoom so her face fills the board.</span>
      <input style={field} placeholder="https://… photo link" value={url} onChange={(e) => setUrl(e.target.value.trim())} />
      <div ref={wrap} onPointerDown={down} onPointerMove={move} onPointerUp={up} style={{ position: 'relative', width: '100%', aspectRatio: '1', touchAction: 'none', cursor: 'crosshair' }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: '#1a171c' }} />
        <div style={{ position: 'absolute', left: size / 2 - scoreR, top: size / 2 - scoreR, width: scoreR * 2, height: scoreR * 2, borderRadius: '50%', overflow: 'hidden', background: '#222' }}>
          {url && <img src={url} alt="" draggable={false} style={{ position: 'absolute', left: F.left, top: F.top, width: F.width, height: F.height, maxWidth: 'none', pointerEvents: 'none' }} />}
        </div>
        <dartbot-dartboard style={{ position: 'absolute', inset: 0, width: size, height: size, pointerEvents: 'none', '--dartbot-board-bg': 'transparent', '--dartbot-sector-bg-1': 'rgba(10,8,10,.2)', '--dartbot-sector-bg-2': 'rgba(214,30,48,.45)', '--dartbot-sector-bg-3': 'rgba(255,244,226,.05)', '--dartbot-sector-bg-4': 'rgba(18,140,72,.45)', '--dartbot-wire-color': '#d9dde3' } as CSSProperties} />
      </div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13 }}>Zoom<input type="range" min="1" max="5" step="0.05" value={zoom} onChange={(e) => setZoom(+e.target.value)} style={{ flex: 1 }} />{zoom.toFixed(2)}×</label>
      <pre style={{ ...field, margin: 0, whiteSpace: 'pre-wrap', fontSize: 12 }}>"darts": {out}</pre>
      <button onClick={() => { navigator.clipboard?.writeText(`"darts": ${out}`); setCopied(true); }} style={{ border: 0, borderRadius: 12, padding: 14, fontWeight: 800, background: '#ff5fa2', color: '#120a14', cursor: 'pointer' }}>{copied ? 'COPIED' : 'COPY FOR THE GAME JSON'}</button>
      <span style={{ fontSize: 12, color: '#888' }}>Paste it into the game file and add "darts" (how many), "target" (score to win) inside the same braces.</span>
    </div>
  </div>);
}
