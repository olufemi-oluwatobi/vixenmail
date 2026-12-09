import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { Home } from './pages/Home';
import { Create } from './pages/Create';
import { Dashboard } from './pages/Dashboard';
import { Fan } from './pages/Fan';

const useHash = () => { const [h, setH] = useState(location.hash.slice(1) || '/'); useEffect(() => { const f = () => { setH(location.hash.slice(1) || '/'); window.scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []); return h; };
function App() {
  const h = useHash(); const path = h.split('?')[0];
  const g = path.match(/^\/g\/([^/]+)$/);
  if (g) return <Fan id={g[1]} />;
  if (path === '/create') return <Create />;
  if (path.startsWith('/dashboard')) return <Dashboard />;
  return <Home />;
}
createRoot(document.getElementById('root')!).render(<App />);
