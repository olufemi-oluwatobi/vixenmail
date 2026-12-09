// Creator sign-in with Clerk. Its sign-in form opens inside our page (no redirect).
interface ClerkJS {
  load: (o?: object) => Promise<void>;
  session?: { getToken: () => Promise<string | null> } | null;
  mountSignIn: (el: HTMLDivElement, props?: object) => void;
  unmountSignIn: (el: HTMLDivElement) => void;
  addListener: (cb: (e: { session?: unknown }) => void) => () => void;
  signOut: (o?: object) => Promise<void>;
}
declare global { interface Window { Clerk?: ClerkJS } }
let loading: Promise<ClerkJS | null> | null = null;

export function clerk(): Promise<ClerkJS | null> {
  return (loading ??= (async () => {
    const cfg = (await (await fetch('/api/config')).json()).clerk as { publishableKey: string; frontendApi: string } | null;
    if (!cfg) return null;
    if (!window.Clerk) await new Promise<void>((ok, bad) => {
      const s = document.createElement('script');
      s.src = `https://${cfg.frontendApi}/npm/@clerk/clerk-js@5/dist/clerk.browser.js`;
      s.async = true; s.crossOrigin = 'anonymous'; s.dataset.clerkPublishableKey = cfg.publishableKey;
      s.onload = () => ok(); s.onerror = () => bad(new Error('Clerk did not load'));
      document.head.appendChild(s);
    });
    await window.Clerk!.load();
    return window.Clerk!;
  })().catch(() => { loading = null; return null; }));
}
export async function signedIn(): Promise<boolean> { return !!(await clerk())?.session; }
export async function token(): Promise<string | null> { return (await (await clerk())?.session?.getToken()) ?? null; }
export async function signOut() { await (await clerk())?.signOut(); location.href = '/'; }

// One sign-in sheet for the whole app: ask() opens it and resolves true once signed in.
type Listener = (open: boolean) => void;
let listeners: Listener[] = []; let pending: ((ok: boolean) => void) | null = null;
export const onSheet = (l: Listener) => { listeners.push(l); return () => { listeners = listeners.filter((x) => x !== l); }; };
export async function ask(): Promise<boolean> {
  if (await signedIn()) return true;
  return new Promise((ok) => { pending = ok; listeners.forEach((l) => l(true)); });
}
export function closeSheet(ok: boolean) { listeners.forEach((l) => l(false)); pending?.(ok); pending = null; }
