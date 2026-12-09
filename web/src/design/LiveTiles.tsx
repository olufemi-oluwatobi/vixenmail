import { useEffect, useState } from 'react';
import { api, left, Json } from '../api';
import { GameArt } from './GameArt';
import { Shown } from '../Media';
import { kindOf, KINDS } from '../kinds';

// Real live games, in the tile style from the Home board.
export function LiveTiles() {
  const [games, setGames] = useState<Json[] | null>(null);
  useEffect(() => { api('/live').then((r) => setGames(r.ok ? r.data.games : [])); }, []);
  if (games === null) return <div style={{ height: 200 }} />;
  if (games.length === 0) return (<a href="#/games" style={{ textDecoration: 'none', color: '#FFFFFF', background: '#1F1530', borderRadius: 24, padding: '22px 20px', display: 'flex', flexDirection: 'column', gap: 6 }}>
    <span style={{ fontWeight: 800, fontSize: 16 }}>No live games yet</span><span style={{ fontSize: 14, color: '#C4B5DA' }}>Be the first. Pick a game and set your prize.</span></a>);
  return (<div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
    {games.map((g) => (<a key={g.id} href={'#/g/' + g.id} style={{ textDecoration: 'none', color: '#FFFFFF', background: '#1F1530', borderRadius: 24, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ position: 'relative', height: 128 }}>
        {g.cover_url ? <Shown src={g.cover_url} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <GameArt kind={kindOf(g.art)} h="128px" />}
        <span style={{ position: 'absolute', left: 8, bottom: 8, display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(18,10,26,.72)', borderRadius: 999, padding: '3px 10px 3px 3px', fontSize: 12, fontWeight: 800 }}>
          <span style={{ width: 24, height: 24, borderRadius: '50%', background: '#FF4FA3', color: '#1A0B14', display: 'flex', alignItems: 'center', justifyContent: 'center', font: "700 12px 'Libre Baskerville', serif" }}>{(g.creator_name || '?')[0].toUpperCase()}</span>{g.creator_name}</span>
      </div>
      <div style={{ padding: '12px 14px 14px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontWeight: 800, fontSize: 15, lineHeight: 1.3 }}>{g.title}</span>
        <span style={{ fontSize: 12, color: '#C4B5DA' }}>{g.players} playing · {left(g.ends_at)} left</span>
        <span style={{ alignSelf: 'flex-start', marginTop: 4, background: '#2B1D40', borderRadius: 999, padding: '3px 10px', fontSize: 11, fontWeight: 800, color: '#FF4FA3' }}>{KINDS[kindOf(g.art)].name}</span>
      </div></a>))}
  </div>);
}
