// Path routing with the History API: /, /games, /create?kind=x, /dashboard, /g/:id
import { useEffect, useState } from 'react';
export const go = (to: string) => { if (to !== location.pathname + location.search) history.pushState(null, '', to); dispatchEvent(new Event('nav')); window.scrollTo(0, 0); };
export function useRoute() {
  const [r, setR] = useState(location.pathname + location.search);
  useEffect(() => {
    const f = () => setR(location.pathname + location.search);
    // same-site links move inside the app without reloading
    const click = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || a.target === '_blank') return;
      const href = a.getAttribute('href') || ''; if (!href.startsWith('/') || href.startsWith('//') || href.startsWith('/api/') || href.startsWith('/media/')) return;
      e.preventDefault(); go(href);
    };
    addEventListener('popstate', f); addEventListener('nav', f); document.addEventListener('click', click);
    return () => { removeEventListener('popstate', f); removeEventListener('nav', f); document.removeEventListener('click', click); };
  }, []);
  const [path, q = ''] = r.split('?');
  return { path, query: new URLSearchParams(q), key: r };
}
