import { GameArt } from './GameArt';
export function MainDesign() {
  return (<><div style={{width: '390px', minHeight: '1920px', boxSizing: 'border-box', background: '#120A1A', color: '#FFFFFF', fontFamily: 'Inter, sans-serif', padding: '20px 0 48px', display: 'flex', flexDirection: 'column', gap: '32px', overflow: 'hidden'}}>
  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px'}}>
    <div style={{font: "700 22px 'Libre Baskerville', serif"}}>Vixen<span style={{color: '#FF4FA3'}}>Games</span></div>
    <a href={'#/dashboard'} style={{color: '#FFFFFF', background: '#1F1530', textDecoration: 'none', fontWeight: '800', fontSize: '14px', borderRadius: '14px', padding: '12px 16px'}}>Sign in</a>
  </div>

  <div style={{position: 'relative', height: '250px'}}>
    <div style={{position: 'absolute', left: '22px', top: '36px', width: '168px', height: '200px', borderRadius: '26px', overflow: 'hidden', transform: 'rotate(-8deg)', boxShadow: '0 20px 40px rgba(0,0,0,.45)'}}><GameArt kind="number" h="200px" /></div>
    <div style={{position: 'absolute', right: '18px', top: '40px', width: '168px', height: '200px', borderRadius: '26px', overflow: 'hidden', transform: 'rotate(8deg)', boxShadow: '0 20px 40px rgba(0,0,0,.45)'}}><GameArt kind="hunt" h="200px" /></div>
    <div style={{position: 'absolute', left: '105px', top: '0', width: '180px', height: '230px', borderRadius: '28px', overflow: 'hidden', boxShadow: '0 24px 48px rgba(0,0,0,.55)'}}><GameArt kind="card" h="230px" /></div>
  </div>

  <div style={{display: 'flex', flexDirection: 'column', gap: '14px', padding: '0 24px', textAlign: 'center', alignItems: 'center'}}>
    <h1 style={{margin: '0', font: "700 38px/1.12 'Libre Baskerville', serif"}}>Play games with your fans.</h1>
    <p style={{margin: '0', fontSize: '17px', lineHeight: '1.55', color: '#C4B5DA'}}>Post a game, set the prize, pick how long it runs. Everyone who guesses right gets the prize. You never read a comment.</p>
    <a href={'#/games'} style={{alignSelf: 'stretch', textAlign: 'center', background: '#FF4FA3', color: '#1A0B14', textDecoration: 'none', fontWeight: '800', fontSize: '16px', letterSpacing: '.06em', borderRadius: '20px', padding: '19px', boxShadow: '0 6px 0 #B8296F', marginTop: '8px'}}>CREATE A GAME</a>
  </div>

  <div style={{display: 'flex', flexDirection: 'column', gap: '10px', padding: '0 20px'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: '16px', background: '#1F1530', borderRadius: '22px', padding: '16px 18px'}}>
      <span style={{width: '48px', height: '48px', flex: 'none', borderRadius: '16px', background: '#FF4FA3', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width={'24'} height={'24'} viewBox={'0 0 24 24'} fill={'none'} stroke={'#1A0B14'} strokeWidth={'2.2'} strokeLinecap={'round'} strokeLinejoin={'round'} aria-hidden={'true'}><rect x={'3'} y={'8'} width={'18'} height={'13'} rx={'2'} /><path d={'M12 8v13M3 12h18M12 8c-2-4-6-4-6-1s4 1 6 1c2 0 6 2 6-1s-4-3-6 1'} /></svg></span>
      <span style={{display: 'flex', flexDirection: 'column', gap: '2px'}}><span style={{fontWeight: '800', fontSize: '16px'}}>Set the prize</span><span style={{fontSize: '14px', color: '#C4B5DA'}}>A video or image for the winners</span></span>
    </div>
    <div style={{display: 'flex', alignItems: 'center', gap: '16px', background: '#1F1530', borderRadius: '22px', padding: '16px 18px'}}>
      <span style={{width: '48px', height: '48px', flex: 'none', borderRadius: '16px', background: '#9B6BFF', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width={'24'} height={'24'} viewBox={'0 0 24 24'} fill={'none'} stroke={'#1A0B14'} strokeWidth={'2.2'} strokeLinecap={'round'} strokeLinejoin={'round'} aria-hidden={'true'}><rect x={'4'} y={'3'} width={'11'} height={'15'} rx={'2'} /><rect x={'9'} y={'6'} width={'11'} height={'15'} rx={'2'} fill={'#9B6BFF'} /><path d={'M14.5 11l1.5 2.5-1.5 2.5-1.5-2.5z'} /></svg></span>
      <span style={{display: 'flex', flexDirection: 'column', gap: '2px'}}><span style={{fontWeight: '800', fontSize: '16px'}}>Make the game</span><span style={{fontSize: '14px', color: '#C4B5DA'}}>Your photo, your question, 3 or 4 options</span></span>
    </div>
    <div style={{display: 'flex', alignItems: 'center', gap: '16px', background: '#1F1530', borderRadius: '22px', padding: '16px 18px'}}>
      <span style={{width: '48px', height: '48px', flex: 'none', borderRadius: '16px', background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width={'24'} height={'24'} viewBox={'0 0 24 24'} fill={'none'} stroke={'#1A0B14'} strokeWidth={'2.2'} strokeLinecap={'round'} strokeLinejoin={'round'} aria-hidden={'true'}><path d={'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1'} /><path d={'M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1'} /></svg></span>
      <span style={{display: 'flex', flexDirection: 'column', gap: '2px'}}><span style={{fontWeight: '800', fontSize: '16px'}}>Share the link</span><span style={{fontSize: '14px', color: '#C4B5DA'}}>On X, your page, anywhere you post</span></span>
    </div>
  </div>

  <div style={{display: 'flex', flexDirection: 'column', gap: '14px'}}>
    <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', padding: '0 20px'}}>
      <h2 style={{margin: '0', font: "700 22px 'Libre Baskerville', serif"}}>Games you can run</h2>
      <a href={'#/games'} style={{fontWeight: '800', fontSize: '14px', textDecoration: 'none', padding: '8px 0'}}>See all 8</a>
    </div>
    <div style={{display: 'flex', gap: '12px', padding: '0 20px'}}>
      <a href={'#/create?kind=lie'} style={{flex: 'none', width: '150px', textDecoration: 'none', color: '#FFFFFF', background: '#1F1530', borderRadius: '22px', overflow: 'hidden'}}><div style={{height: '120px'}}><GameArt kind="lie" h="120px" /></div><div style={{padding: '12px 14px 14px', fontWeight: '800', fontSize: '15px'}}>2 truths and a lie</div></a>
      <a href={'#/create?kind=pong'} style={{flex: 'none', width: '150px', textDecoration: 'none', color: '#FFFFFF', background: '#1F1530', borderRadius: '22px', overflow: 'hidden'}}><div style={{height: '120px'}}><GameArt kind="pong" h="120px" /></div><div style={{padding: '12px 14px 14px', fontWeight: '800', fontSize: '15px'}}>Can I do it?</div></a>
      <a href={'#/create?kind=draw'} style={{flex: 'none', width: '150px', textDecoration: 'none', color: '#FFFFFF', background: '#1F1530', borderRadius: '22px', overflow: 'hidden'}}><div style={{height: '120px'}}><GameArt kind="draw" h="120px" /></div><div style={{padding: '12px 14px 14px', fontWeight: '800', fontSize: '15px'}}>What am I drawing</div></a>
    </div>
  </div>
  <div style={{display: 'flex', flexDirection: 'column', gap: '14px', padding: '0 20px'}}>
    <div style={{display: 'flex', flexDirection: 'column', gap: '4px'}}>
      <h2 style={{margin: '0', font: "700 22px 'Libre Baskerville', serif"}}>Games other creators are making</h2>
      <p style={{margin: '0', fontSize: '14px', color: '#C4B5DA'}}>Live right now. Tap one to see how it plays.</p>
    </div>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '12px'}}>
      <a href={'#/create?kind=outfit'} style={{textDecoration: 'none', color: '#FFFFFF', background: '#1F1530', borderRadius: '24px', overflow: 'hidden', display: 'flex', flexDirection: 'column'}}>
        <div style={{position: 'relative', height: '128px'}}><GameArt kind="outfit" h="128px" />
          <span style={{position: 'absolute', left: '8px', bottom: '8px', display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(18,10,26,.72)', borderRadius: '999px', padding: '3px 10px 3px 3px', fontSize: '12px', fontWeight: '800'}}><span style={{width: '24px', height: '24px', borderRadius: '50%', background: '#FF4FA3', color: '#1A0B14', display: 'flex', alignItems: 'center', justifyContent: 'center', font: "700 12px 'Libre Baskerville', serif"}}>K</span>@kai.cos</span>
        </div>
        <div style={{padding: '12px 14px 14px', display: 'flex', flexDirection: 'column', gap: '4px'}}><span style={{fontWeight: '800', fontSize: '15px', lineHeight: '1.3'}}>What color is my hoodie?</span><span style={{fontSize: '12px', color: '#C4B5DA'}}>482 playing · 2d left</span><span style={{alignSelf: 'flex-start', marginTop: '4px', background: '#2B1D40', borderRadius: '999px', padding: '3px 9px', fontSize: '11px', fontWeight: '800', color: '#FF8FC4'}}>Reveal</span></div>
      </a>
      <a href={'#/create?kind=hunt'} style={{textDecoration: 'none', color: '#FFFFFF', background: '#1F1530', borderRadius: '24px', overflow: 'hidden', display: 'flex', flexDirection: 'column'}}>
        <div style={{position: 'relative', height: '128px'}}><GameArt kind="hunt" h="128px" />
          <span style={{position: 'absolute', left: '8px', bottom: '8px', display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(18,10,26,.72)', borderRadius: '999px', padding: '3px 10px 3px 3px', fontSize: '12px', fontWeight: '800'}}><span style={{width: '24px', height: '24px', borderRadius: '50%', background: '#9B6BFF', color: '#1A0B14', display: 'flex', alignItems: 'center', justifyContent: 'center', font: "700 12px 'Libre Baskerville', serif"}}>N</span>@nova.ink</span>
        </div>
        <div style={{padding: '12px 14px 14px', display: 'flex', flexDirection: 'column', gap: '4px'}}><span style={{fontWeight: '800', fontSize: '15px', lineHeight: '1.3'}}>How many differences?</span><span style={{fontSize: '12px', color: '#C4B5DA'}}>156 playing · 4d left</span><span style={{alignSelf: 'flex-start', marginTop: '4px', background: '#2B1D40', borderRadius: '999px', padding: '3px 9px', fontSize: '11px', fontWeight: '800', color: '#FF8FC4'}}>Numbers</span></div>
      </a>
      <a href={'#/create?kind=draw'} style={{textDecoration: 'none', color: '#FFFFFF', background: '#1F1530', borderRadius: '24px', overflow: 'hidden', display: 'flex', flexDirection: 'column'}}>
        <div style={{position: 'relative', height: '128px'}}><GameArt kind="draw" h="128px" />
          <span style={{position: 'absolute', left: '8px', bottom: '8px', display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(18,10,26,.72)', borderRadius: '999px', padding: '3px 10px 3px 3px', fontSize: '12px', fontWeight: '800'}}><span style={{width: '24px', height: '24px', borderRadius: '50%', background: '#FFD166', color: '#1A0B14', display: 'flex', alignItems: 'center', justifyContent: 'center', font: "700 12px 'Libre Baskerville', serif"}}>L</span>@luna.draws</span>
        </div>
        <div style={{padding: '12px 14px 14px', display: 'flex', flexDirection: 'column', gap: '4px'}}><span style={{fontWeight: '800', fontSize: '15px', lineHeight: '1.3'}}>What am I drawing?</span><span style={{fontSize: '12px', color: '#C4B5DA'}}>903 playing · 6h left</span><span style={{alignSelf: 'flex-start', marginTop: '4px', background: '#2B1D40', borderRadius: '999px', padding: '3px 9px', fontSize: '11px', fontWeight: '800', color: '#FF8FC4'}}>Reveal</span></div>
      </a>
      <a href={'#/create?kind=lie'} style={{textDecoration: 'none', color: '#FFFFFF', background: '#1F1530', borderRadius: '24px', overflow: 'hidden', display: 'flex', flexDirection: 'column'}}>
        <div style={{position: 'relative', height: '128px'}}><GameArt kind="lie" h="128px" />
          <span style={{position: 'absolute', left: '8px', bottom: '8px', display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(18,10,26,.72)', borderRadius: '999px', padding: '3px 10px 3px 3px', fontSize: '12px', fontWeight: '800'}}><span style={{width: '24px', height: '24px', borderRadius: '50%', background: '#FFFFFF', color: '#1A0B14', display: 'flex', alignItems: 'center', justifyContent: 'center', font: "700 12px 'Libre Baskerville', serif"}}>R</span>@remi.fit</span>
        </div>
        <div style={{padding: '12px 14px 14px', display: 'flex', flexDirection: 'column', gap: '4px'}}><span style={{fontWeight: '800', fontSize: '15px', lineHeight: '1.3'}}>Which one is the lie?</span><span style={{fontSize: '12px', color: '#C4B5DA'}}>211 playing · 1d left</span><span style={{alignSelf: 'flex-start', marginTop: '4px', background: '#2B1D40', borderRadius: '999px', padding: '3px 9px', fontSize: '11px', fontWeight: '800', color: '#FF8FC4'}}>Pick one</span></div>
      </a>
    </div>
  </div>
</div></>);
}

