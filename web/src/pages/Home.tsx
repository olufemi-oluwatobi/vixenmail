import { useEffect, useState } from 'react';
import { clerk, signIn } from '../clerk';
export function Home() {
  const [signedIn, setSignedIn] = useState(false); const [e, setE] = useState('');
  useEffect(() => { clerk().then((c) => setSignedIn(!!c?.session)); }, []);
  const go = () => signIn().catch((x) => setE(x.message));
  return (<div className="wrap">
    <div className="hero" style={{ height: 340 }}><span className="spark" style={{ left: 30, top: 60 }}>♥</span><span className="spark" style={{ right: 40, top: 120, animationDelay: '1s' }}>✦</span><div className="fade" /></div>
    <div className="pad col" style={{ marginTop: -80, position: 'relative' }}>
      <span className="label">VIXENGAMES</span>
      <h1 style={{ fontSize: 36, lineHeight: 1.12 }}>Create games. Bond with your audience.</h1>
      <p className="muted">Fans guess, winners unlock your prize. No comments to read, no DMs to send. Your first 2 games are free.</p>
    </div>
    <div className="pad col">
      {signedIn ? <><a href="#/create"><button className="btn pink">CREATE A GAME</button></a><a href="#/dashboard"><button className="btn ghost">MY GAMES</button></a></>
        : <button className="btn pink" onClick={go}>START FREE</button>}
      {e && <div className="err">{e}</div>}
    </div>
    <div className="card"><span className="label">HOW IT WORKS</span>
      {['Set the prize and the question.', 'Share your link. Fans play with just a name.', 'When time is up, winners unlock the prize automatically.'].map((t, i) => <div className="row" key={i}><span className="av" style={{ width: 34, height: 34, fontSize: 15 }}>{i + 1}</span><span className="muted">{t}</span></div>)}</div>
  </div>);
}
