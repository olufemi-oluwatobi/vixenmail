import type React from 'react';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { MainDesign } from './design/Main';
import { GamesDesign } from './design/Games';
import { Create } from './pages/Create';
import { Dashboard } from './pages/Dashboard';
import { Fan } from './pages/Fan';

const useHash = () => { const [h, setH] = useState(location.hash.slice(1) || '/'); useEffect(() => { const f = () => { setH(location.hash.slice(1) || '/'); window.scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []); return h; };
const Board = ({ children }: { children: React.ReactNode }) => <div style={{ display: 'flex', justifyContent: 'center', background: '#120A1A', minHeight: '100vh' }}>{children}</div>;
function App() {
  const path = useHash().split('?')[0];
  const g = path.match(/^\/g\/([^/]+)$/);
  if (g) return <Fan key={g[1]} id={g[1]} />;
  if (path === '/create') return <Create key={location.hash} />;
  if (path === '/dashboard') return <Dashboard />;
  if (path === '/games') return <Board><GamesDesign /></Board>;
  return <Board><MainDesign /></Board>;
}
createRoot(document.getElementById('root')!).render(<App />);
