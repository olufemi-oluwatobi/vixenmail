import { GameArt } from '../design/GameArt';
import { Shown } from '../Media';
import { left } from '../api';
import { KINDS, kindOf } from '../kinds';
import * as u from '../ui';

export type IntroData = { title: string; creator_name: string; cover_url?: string | null; art?: string | null; blurb?: string | null; players: number; ends_at: number; status: string; questions: number; prize?: { title: string; image_url?: string | null } | null };

/** The page fans land on: creator photo up front, then the game, the prize, and Start. */
export function Intro({ g, onStart, preview }: { g: IntroData; onStart?: () => void; preview?: boolean }) {
  const art = kindOf(g.art), K = KINDS[art];
  const live = g.status === 'live';
  return (<div style={{ ...u.page, gap: 0, paddingBottom: preview ? 24 : 48, minHeight: preview ? 0 : '100vh' }}>
    <div style={{ position: 'relative', height: preview ? 340 : 'min(62vh, 520px)', overflow: 'hidden' }}>
      {g.cover_url ? <Shown src={g.cover_url} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} /> : <GameArt kind={art} h="100%" />}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #120A1A 2%, rgba(18,10,26,.55) 30%, rgba(18,10,26,0) 60%)' }} />
      <span style={{ position: 'absolute', left: 16, top: 16, display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(18,10,26,.6)', borderRadius: 999, padding: '5px 16px 5px 5px' }}>
        <span style={{ width: 36, height: 36, borderRadius: '50%', background: u.C.pink, display: 'flex', alignItems: 'center', justifyContent: 'center', color: u.C.ink, font: `700 16px ${u.serif}` }}>{(g.creator_name || '?')[0].toUpperCase()}</span>
        <span style={{ fontWeight: 800, fontSize: 14 }}>{g.creator_name}</span>
      </span>
      <span style={{ position: 'absolute', right: 16, top: 18, background: live ? u.C.pink : u.C.ink, color: live ? u.C.ink : '#fff', borderRadius: 999, padding: '8px 12px', fontWeight: 800, fontSize: 12, letterSpacing: '.08em' }}>{live ? `LIVE · ${left(g.ends_at)} LEFT` : 'ENDED'}</span>
      <div style={{ position: 'absolute', left: 20, right: 20, bottom: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={{ ...u.eyebrow, color: '#FFD6EA' }}>{K.name.toUpperCase()}</span>
        <h1 style={{ margin: 0, font: `700 32px/1.12 ${u.serif}`, textShadow: '0 2px 18px rgba(0,0,0,.4)' }}>{g.title}</h1>
      </div>
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 8 }}>
      {g.blurb && <p style={{ ...u.lead, padding: '0 20px' }}>{g.blurb}</p>}
      <div style={{ padding: '0 20px', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
        <div style={u.stat}><span style={u.statB}>{g.players}</span><span style={u.small}>playing</span></div>
        <div style={u.stat}><span style={{ ...u.statB, color: u.C.pink }}>{g.questions}</span><span style={u.small}>question{g.questions === 1 ? '' : 's'}</span></div>
        <div style={u.stat}><span style={{ ...u.statB, color: '#B794FF' }}>Free</span><span style={u.small}>to play</span></div>
      </div>
      {g.prize && <div style={{ margin: '0 16px', background: u.C.s, borderRadius: 24, padding: 12, display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ width: 76, height: 76, borderRadius: 18, overflow: 'hidden', flex: 'none', background: 'linear-gradient(135deg,#FF4FA3,#9B6BFF)', position: 'relative' }}>
          {g.prize.image_url && <Shown src={g.prize.image_url} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(10px)', transform: 'scale(1.2)' }} />}
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ position: 'absolute', left: 25, top: 25 }} aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
        </span>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><span style={u.eyebrow}>THE PRIZE</span><span style={{ fontWeight: 800, fontSize: 17 }}>{g.prize.title}</span><span style={u.small}>Unlocks for everyone who gets it right.</span></span>
      </div>}
      <div style={{ margin: '0 16px', background: u.C.s, borderRadius: 24, padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {['Make your guess. No account needed.', 'Come back when time is up.', 'Got it right? The prize unlocks for you.'].map((t, i) => <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14, color: '#E6DCF5' }}><span style={{ width: 26, height: 26, borderRadius: 9, background: u.C.s2, color: u.C.pink, fontWeight: 800, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{i + 1}</span>{t}</span>)}
      </div>
      <div style={{ padding: '4px 20px 0' }}><button style={u.btnPink} onClick={onStart} disabled={!onStart}>{live ? 'START PLAYING' : 'SEE RESULT'}</button></div>
    </div>
  </div>);
}
