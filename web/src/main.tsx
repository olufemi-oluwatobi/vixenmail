import { createRoot } from 'react-dom/client';
import './styles.css';
import { useRoute } from './nav';
import { MainDesign } from './design/Main';
import { Games } from './pages/Games';
import { Create } from './pages/Create';
import { Dashboard } from './pages/Dashboard';
import { Fan } from './pages/Fan';
import { Profile } from './pages/Profile';
import { Style } from './pages/Style';
import { Play } from './play/Play';
import { Aim } from './play/Aim';
import { SignInSheet } from './SignInSheet';

// Old #/ links keep working.
if (location.hash.startsWith('#/')) history.replaceState(null, '', location.hash.slice(1));

function Routes() {
  const { path, query, key } = useRoute();
  const g = path.match(/^\/g\/([^/]+)$/);
  if (g) return <Fan key={g[1]} id={g[1]} />;
  if (path === '/create') return <Create key={key} kind={query.get('kind')} />;
  if (path === '/dashboard') return <Dashboard />;
  const c = path.match(/^\/c\/([^/]+)$/);
  if (c) return <Profile key={c[1]} id={c[1]} />;
  const pl = path.match(/^\/play\/([\w-]+)$/);
  if (pl) return <Play key={pl[1]} slug={pl[1]} />;
  if (path === '/aim') return <Aim />;
  if (path === '/style' || path === '/style.html') return <Style />;
  if (path === '/games') return <Games />;
  return <div style={{ display: 'flex', justifyContent: 'center', background: '#120A1A', minHeight: '100vh' }}><MainDesign /></div>;
}
createRoot(document.getElementById('root')!).render(<><Routes /><SignInSheet /></>);
