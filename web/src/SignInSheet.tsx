import { useEffect, useRef, useState } from 'react';
import { clerk, onSheet, closeSheet } from './clerk';
import { C, serif } from './ui';

/** Bottom sheet with Clerk's sign-in form, opened by ask(). */
export function SignInSheet() {
  const [open, setOpen] = useState(false); const [err, setErr] = useState('');
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => onSheet(setOpen), []);
  useEffect(() => {
    if (!open) return;
    let off = () => {}; const el = box.current;
    clerk().then((c) => {
      if (!c || !el) return setErr('Sign-in is not available right now. Try again in a minute.');
      c.mountSignIn(el, { routing: 'virtual', forceRedirectUrl: location.href, signUpForceRedirectUrl: location.href, appearance: { variables: { colorPrimary: C.pink, colorBackground: C.s, colorText: '#FFFFFF', colorInputBackground: C.s2, colorInputText: '#FFFFFF', colorTextSecondary: C.mut, borderRadius: '14px', fontFamily: 'Inter, sans-serif' }, elements: { card: { boxShadow: 'none', width: '100%' }, rootBox: { width: '100%' } } } });
      off = c.addListener(({ session }) => { if (session) closeSheet(true); });
    });
    return () => { off(); clerk().then((c) => el && c?.unmountSignIn(el)); };
  }, [open]);
  if (!open) return null;
  return (<div style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(8,4,12,.7)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }} onClick={() => closeSheet(false)}>
    <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 430, maxHeight: '92vh', overflowY: 'auto', background: C.s, borderRadius: '28px 28px 0 0', padding: '20px 16px 28px', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 6px' }}>
        <span style={{ font: `700 20px ${serif}` }}>Sign in to save your game</span>
        <button onClick={() => closeSheet(false)} aria-label="Close" style={{ width: 36, height: 36, border: 0, borderRadius: 12, background: C.s2, color: '#fff', fontSize: 18, cursor: 'pointer' }}>×</button>
      </div>
      <span style={{ fontSize: 14, color: C.mut, padding: '0 6px' }}>Free. Your first 2 games cost nothing.</span>
      {err && <span style={{ color: '#ffb3d6', fontSize: 14, padding: '0 6px' }}>{err}</span>}
      <div ref={box} />
    </div>
  </div>);
}
