import { useEffect, useState } from 'react';
import { api, left, Json } from '../api';
import { GameArt } from '../design/GameArt';
import { Shown } from '../Media';
import { kindOf, KINDS } from '../kinds';
import * as u from '../ui';

export function Profile({ id }: { id: string }) {
  const [c, setC] = useState<Json>(null); const [missing, setMissing] = useState(false);
  useEffect(() => { api('/c/' + id).then((r) => (r.ok ? setC(r.data) : setMissing(true))); }, [id]);
  if (missing) return (<div style={{ ...u.page, justifyContent: 'center', padding: 24 }}><h1 style={u.h1}>Creator not found.</h1></div>);
  if (!c) return <div style={u.page} />;
  const live = c.games.filter((g: Json) => g.status === 'live'), past = c.games.filter((g: Json) => g.status !== 'live');
  const Tile = ({ g }: { g: Json }) => (<a href={'/g/' + g.id} style={{ textDecoration: 'none', color: '#FFFFFF', background: u.C.s, borderRadius: 22, overflow: 'hidden', display: 'flex', flexDirection: 'column', opacity: g.status === 'live' ? 1 : 0.7 }}>
    <div style={{ height: 120 }}>{g.cover_url ? <Shown src={g.cover_url} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <GameArt kind={kindOf(g.art)} h="120px" />}</div>
    <div style={{ padding: '12px 14px 14px', display: 'flex', flexDirection: 'column', gap: 4 }}><span style={{ fontWeight: 800, fontSize: 14, lineHeight: 1.3 }}>{g.title}</span><span style={u.small}>{g.status === 'live' ? `${g.players} playing · ${left(g.ends_at)} left` : `Ended · ${KINDS[kindOf(g.art)].name}`}</span></div></a>);
  return (<div style={{ ...u.page, gap: 22 }}>
    <div style={{ height: 150, background: 'linear-gradient(135deg,#FF4FA3,#9B6BFF 70%,#2A1440)', position: 'relative' }}>
      <span style={{ position: 'absolute', left: 20, bottom: -40, width: 88, height: 88, borderRadius: '50%', background: u.C.pink, border: `5px solid ${u.C.bg}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: u.C.ink, font: `700 36px ${u.serif}` }}>{c.name[0].toUpperCase()}</span>
    </div>
    <div style={{ padding: '30px 20px 0', display: 'flex', flexDirection: 'column', gap: 4 }}><h1 style={{ margin: 0, font: `700 28px ${u.serif}` }}>{c.name}</h1><span style={u.small}>{live.length} live game{live.length === 1 ? '' : 's'}</span></div>
    {live.length > 0 && <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 10 }}><span style={{ fontWeight: 800, fontSize: 16 }}>Play now</span><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>{live.map((g: Json) => <Tile key={g.id} g={g} />)}</div></div>}
    {past.length > 0 && <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 10 }}><span style={{ fontWeight: 800, fontSize: 16 }}>Past games</span><div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>{past.map((g: Json) => <Tile key={g.id} g={g} />)}</div></div>}
  </div>);
}
