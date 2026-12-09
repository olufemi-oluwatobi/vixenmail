import { GameArt } from './GameArt';
export function GamesDesign() {
  return (<><div style={{width: '390px', minHeight: '1760px', boxSizing: 'border-box', background: '#120A1A', color: '#FFFFFF', fontFamily: 'Inter, sans-serif', padding: '20px 20px 48px', display: 'flex', flexDirection: 'column', gap: '24px'}}>
  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
    <a href={'#/'} aria-label={'Back'} style={{width: '44px', height: '44px', borderRadius: '14px', background: '#1F1530', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width={'20'} height={'20'} viewBox={'0 0 24 24'} fill={'none'} stroke={'#FFFFFF'} strokeWidth={'2.5'} strokeLinecap={'round'} strokeLinejoin={'round'} aria-hidden={'true'}><path d={'M15 18l-6-6 6-6'} /></svg></a>
    <span style={{fontWeight: '800', fontSize: '12px', letterSpacing: '.14em', color: '#C4B5DA'}}>STEP 1 OF 3</span>
  </div>
  <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
    <h1 style={{margin: '0', font: "700 34px/1.12 'Libre Baskerville', serif"}}>Pick a game</h1>
    <p style={{margin: '0', fontSize: '16px', lineHeight: '1.5', color: '#C4B5DA'}}>Three kinds. Every one has a prize for the right guess.</p>
  </div>

  <div style={{display: 'flex', gap: '8px'}}>
    <a href={'#/games'} onClick={(e) => { e.preventDefault(); document.getElementById('reveal')?.scrollIntoView({ behavior: 'smooth' }); }} style={{textDecoration: 'none', background: '#FF4FA3', color: '#1A0B14', borderRadius: '999px', padding: '11px 16px', fontWeight: '800', fontSize: '14px'}}>Reveal</a>
    <a href={'#/games'} onClick={(e) => { e.preventDefault(); document.getElementById('numbers')?.scrollIntoView({ behavior: 'smooth' }); }} style={{textDecoration: 'none', background: '#1F1530', color: '#FFFFFF', borderRadius: '999px', padding: '11px 16px', fontWeight: '800', fontSize: '14px'}}>Numbers</a>
    <a href={'#/games'} onClick={(e) => { e.preventDefault(); document.getElementById('pick')?.scrollIntoView({ behavior: 'smooth' }); }} style={{textDecoration: 'none', background: '#1F1530', color: '#FFFFFF', borderRadius: '999px', padding: '11px 16px', fontWeight: '800', fontSize: '14px'}}>Pick one</a>
  </div>

  <section id={'reveal'} style={{display: 'flex', flexDirection: 'column', gap: '14px'}}>
    <div style={{display: 'flex', flexDirection: 'column', gap: '4px'}}>
      <h2 style={{margin: '0', font: "700 22px 'Libre Baskerville', serif"}}>Reveal games</h2>
      <p style={{margin: '0', fontSize: '14px', lineHeight: '1.45', color: '#C4B5DA'}}>Fans guess. When time is up your photo or video shows the answer.</p>
    </div>
    <a href={'#/create?kind=outfit'} style={{textDecoration: 'none', color: '#FFFFFF', background: '#1F1530', borderRadius: '28px', overflow: 'hidden', display: 'flex', flexDirection: 'column'}}>
      <div style={{height: '180px'}}><GameArt kind="outfit" h="180px" /></div>
      <div style={{padding: '16px 20px 20px', display: 'flex', flexDirection: 'column', gap: '6px'}}>
        <span style={{alignSelf: 'flex-start', background: '#FF4FA3', color: '#1A0B14', borderRadius: '999px', padding: '5px 10px', fontSize: '11px', fontWeight: '800', letterSpacing: '.1em'}}>NEW</span>
        <span style={{font: "700 21px 'Libre Baskerville', serif"}}>What color am I wearing</span>
        <span style={{fontSize: '14px', lineHeight: '1.45', color: '#C4B5DA'}}>Pick the piece, set its color. Fans vote, the photo reveals it.</span>
      </div>
    </a>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '10px'}}>
      <a href={'#/create?kind=card'} style={{textDecoration: 'none', color: '#FFFFFF', background: '#1F1530', borderRadius: '22px', overflow: 'hidden'}}><div style={{height: '96px'}}><GameArt kind="card" h="96px" /></div><div style={{padding: '10px 12px 12px', fontWeight: '800', fontSize: '14px', lineHeight: '1.3'}}>Pick a card</div></a>
      <a href={'#/create?kind=draw'} style={{textDecoration: 'none', color: '#FFFFFF', background: '#1F1530', borderRadius: '22px', overflow: 'hidden'}}><div style={{height: '96px'}}><GameArt kind="draw" h="96px" /></div><div style={{padding: '10px 12px 12px', fontWeight: '800', fontSize: '14px', lineHeight: '1.3'}}>What am I drawing</div></a>
      <a href={'#/create?kind=pong'} style={{textDecoration: 'none', color: '#FFFFFF', background: '#1F1530', borderRadius: '22px', overflow: 'hidden'}}><div style={{height: '96px'}}><GameArt kind="pong" h="96px" /></div><div style={{padding: '10px 12px 12px', fontWeight: '800', fontSize: '14px', lineHeight: '1.3'}}>Can I do it?</div></a>
    </div>
  </section>

  <section id={'numbers'} style={{display: 'flex', flexDirection: 'column', gap: '14px'}}>
    <div style={{display: 'flex', flexDirection: 'column', gap: '4px'}}>
      <h2 style={{margin: '0', font: "700 22px 'Libre Baskerville', serif"}}>Number games</h2>
      <p style={{margin: '0', fontSize: '14px', lineHeight: '1.45', color: '#C4B5DA'}}>Fans pick a range or a count.</p>
    </div>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '12px'}}>
      <a href={'#/create?kind=hunt'} style={{textDecoration: 'none', color: '#FFFFFF', background: '#1F1530', borderRadius: '24px', overflow: 'hidden'}}><div style={{height: '120px'}}><GameArt kind="hunt" h="120px" /></div><div style={{padding: '14px 14px 16px', display: 'flex', flexDirection: 'column', gap: '4px'}}><span style={{fontWeight: '800', fontSize: '16px'}}>Spot the difference</span><span style={{fontSize: '13px', lineHeight: '1.4', color: '#C4B5DA'}}>How many changes in the second photo?</span></div></a>
      <a href={'#/create?kind=number'} style={{textDecoration: 'none', color: '#FFFFFF', background: '#1F1530', borderRadius: '24px', overflow: 'hidden'}}><div style={{height: '120px'}}><GameArt kind="number" h="120px" /></div><div style={{padding: '14px 14px 16px', display: 'flex', flexDirection: 'column', gap: '4px'}}><span style={{fontWeight: '800', fontSize: '16px'}}>Choose a number</span><span style={{fontSize: '13px', lineHeight: '1.4', color: '#C4B5DA'}}>1 to 100 in four ranges.</span></div></a>
    </div>
  </section>

  <section id={'pick'} style={{display: 'flex', flexDirection: 'column', gap: '14px'}}>
    <div style={{display: 'flex', flexDirection: 'column', gap: '4px'}}>
      <h2 style={{margin: '0', font: "700 22px 'Libre Baskerville', serif"}}>Pick one games</h2>
      <p style={{margin: '0', fontSize: '14px', lineHeight: '1.45', color: '#C4B5DA'}}>Questions about you. Fans pick the right answer.</p>
    </div>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '12px'}}>
      <a href={'#/create?kind=lie'} style={{textDecoration: 'none', color: '#FFFFFF', background: '#1F1530', borderRadius: '24px', overflow: 'hidden'}}><div style={{height: '120px'}}><GameArt kind="lie" h="120px" /></div><div style={{padding: '14px 14px 16px', display: 'flex', flexDirection: 'column', gap: '4px'}}><span style={{fontWeight: '800', fontSize: '16px'}}>2 truths and a lie</span><span style={{fontSize: '13px', lineHeight: '1.4', color: '#C4B5DA'}}>Fans spot the lie.</span></div></a>
      <a href={'#/create?kind=about'} style={{textDecoration: 'none', color: '#FFFFFF', background: '#1F1530', borderRadius: '24px', overflow: 'hidden'}}><div style={{height: '120px'}}><GameArt kind="about" h="120px" /></div><div style={{padding: '14px 14px 16px', display: 'flex', flexDirection: 'column', gap: '4px'}}><span style={{fontWeight: '800', fontSize: '16px'}}>About me</span><span style={{fontSize: '13px', lineHeight: '1.4', color: '#C4B5DA'}}>How do I take my coffee?</span></div></a>
    </div>
  </section>
</div></>);
}

