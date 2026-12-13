import { useEffect, useRef, useState } from 'react';
import { place } from './aim';

/** Internal tool: pick which part of a photo sits under the bullseye. Outputs the JSON to paste into a darts game. */
export function Aim() {
  const [url, setUrl] = useState(new URLSearchParams(location.search).get('img') || '');
  const [spot, setSpot] = useState({ x: 0.5, y: 0.5 }); const [zoom, setZoom] = useState(1.4);
  const [nat, setNat] = useState({ w: 1000, h: 1400 }); const [box, setBox] = useState({ w: 360, h: 520 }); const [copied, setCopied] = useState(false);
  const stage = useRef<HTMLDivElement>(null); const drag = useRef<{ x: number; y: number; s: { x: number; y: number }; moved: boolean } | null>(null);
  useEffect(() => { const el = stage.current; if (!el) return; const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight })); ro.observe(el); return () => ro.disconnect(); }, []);
  useEffect(() => { if (!url) return; const i = new Image(); i.onload = () => setNat({ w: i.naturalWidth, h: i.naturalHeight }); i.src = url; }, [url]);
  const P = place(box.w, box.h, nat.w, nat.h, spot, zoom), R = Math.min(box.w, box.h) * 0.42;
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const down = (e: React.PointerEvent) => { (e.target as Element).setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, s: spot, moved: false }; };
  const move = (e: React.PointerEvent) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 4) d.moved = true;
    if (d.moved) setSpot({ x: clamp(d.s.x + dx / P.width), y: clamp(d.s.y + dy / P.height) }); };
  const up = (e: React.PointerEvent) => { const d = drag.current; drag.current = null; if (!d || d.moved) return;
    const r = stage.current!.getBoundingClientRect(); // a tap moves that point to the bullseye
    setSpot({ x: clamp((e.clientX - r.left - P.left) / P.width), y: clamp((e.clientY - r.top - P.top) / P.height) }); };
  const out = JSON.stringify({ darts: { image: url, spot: { x: +spot.x.toFixed(3), y: +spot.y.toFixed(3) }, zoom: +zoom.toFixed(2) } }, null, 2);
  const field: React.CSSProperties = { background: '#1d1b24', border: '1px solid #333', borderRadius: 12, padding: '12px 14px', color: '#fff', font: '14px Inter, sans-serif', width: '100%', boxSizing: 'border-box' };
  return (<div style={{ minHeight: '100vh', background: '#0f0e13', color: '#fff', fontFamily: 'Inter, sans-serif', display: 'flex', justifyContent: 'center' }}>
    <div style={{ width: '100%', maxWidth: 480, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <b style={{ fontSize: 18 }}>Set the bullseye</b>
      <span style={{ fontSize: 13, color: '#aaa' }}>Paste a photo link. Tap the spot that should be the bullseye, drag to fine-tune, zoom with the slider.</span>
      <input style={field} placeholder="https://… photo link" value={url} onChange={(e) => setUrl(e.target.value.trim())} />
      <div ref={stage} onPointerDown={down} onPointerMove={move} onPointerUp={up} style={{ position: 'relative', height: '58vh', borderRadius: 22, overflow: 'hidden', background: '#222', touchAction: 'none', cursor: 'grab' }}>
        {url && <img src={url} alt="" draggable={false} style={{ position: 'absolute', left: P.left, top: P.top, width: P.width, height: P.height, maxWidth: 'none', pointerEvents: 'none' }} />}
        <svg width={box.w} height={box.h} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}><g transform={`translate(${P.cx} ${P.cy})`}>
          {[1, 0.66, 0.34].map((r) => <circle key={r} r={r * R} fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="1.5" />)}
          <circle r={0.1 * R} fill="#ff5fa2" fillOpacity=".5" stroke="#fff" strokeWidth="2" /><path d={`M-${R} 0H${R}M0 -${R}V${R}`} stroke="#fff" strokeOpacity=".25" /></g></svg>
      </div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13 }}>Zoom<input type="range" min="1" max="4" step="0.05" value={zoom} onChange={(e) => setZoom(+e.target.value)} style={{ flex: 1 }} />{zoom.toFixed(2)}×</label>
      <pre style={{ ...field, margin: 0, whiteSpace: 'pre-wrap', fontSize: 12 }}>{out}</pre>
      <button onClick={() => { navigator.clipboard?.writeText(out.slice(1, -1).trim()); setCopied(true); }} style={{ border: 0, borderRadius: 12, padding: 14, fontWeight: 800, background: '#ff5fa2', color: '#120a14', cursor: 'pointer' }}>{copied ? 'COPIED' : 'COPY FOR THE GAME JSON'}</button>
    </div>
  </div>);
}
