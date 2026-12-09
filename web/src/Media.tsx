import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { upload } from './api';
import { C } from './ui';

export type Picked = { url: string; video: boolean } | null;
/** Tap-to-upload slot in the style of the Builder board's picture slots. */
export function MediaSlot({ value, onChange, height, label, icon, video = true, needSignIn }: { value: Picked; onChange: (v: Picked) => void; height: number; label: string; icon: 'play' | 'photo'; video?: boolean; needSignIn?: () => void }) {
  const ref = useRef<HTMLInputElement>(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const pick = async (f?: File) => { if (!f) return; setErr(''); setBusy(true); try { onChange({ url: await upload(f), video: f.type.startsWith('video/') }); } catch (e) { setErr((e as Error).message); } setBusy(false); };
  const box: CSSProperties = { position: 'relative', height, borderRadius: 22, background: C.s2, overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, color: C.mut, fontSize: 14, fontWeight: 600, border: 0, width: '100%', cursor: 'pointer', font: '600 14px Inter, sans-serif' };
  return (<div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    <button type="button" style={box} onClick={() => (needSignIn ? needSignIn() : ref.current?.click())} disabled={busy}>
      {value ? (value.video ? <video src={value.url} muted playsInline autoPlay loop style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} /> : <img src={value.url} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />) : null}
      {value ? <span style={{ position: 'absolute', right: 12, bottom: 12, background: 'rgba(18,10,26,.75)', color: '#fff', borderRadius: 999, padding: '8px 14px', fontWeight: 800, fontSize: 13 }}>{busy ? 'Uploading…' : 'Change'}</span>
        : <>{icon === 'play'
          ? <span style={{ width: 56, height: 56, borderRadius: '50%', background: C.pink, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="26" height="26" viewBox="0 0 24 24" fill="#1A0B14" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg></span>
          : <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#9B6BFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></svg>}
          {busy ? 'Uploading…' : label}</>}
    </button>
    <input ref={ref} type="file" hidden accept={video ? 'image/*,video/*' : 'image/*'} onChange={(e) => pick(e.target.files?.[0])} />
    {err && <span style={{ fontSize: 13, color: '#ffb3d6' }}>{err}</span>}
  </div>);
}

/** Shows an uploaded file whether it is a photo or a video. */
export function Shown({ src, style, controls }: { src: string; style?: CSSProperties; controls?: boolean }) {
  const [video, setVideo] = useState(false);
  return video ? <video src={src} controls={controls} playsInline muted={!controls} autoPlay={!controls} loop={!controls} style={style} /> : <img src={src} alt="" style={style} onError={() => setVideo(true)} />;
}
