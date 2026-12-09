import { go } from './nav';
// Creator sign-in with Clerk. Clerk's script loads from the instance's Frontend API host.
interface ClerkJS {
  load: (o?: object) => Promise<void>;
  session?: { getToken: () => Promise<string | null> } | null;
  user?: { firstName?: string | null } | null;
  redirectToSignIn: (o?: object) => Promise<unknown>;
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
export async function token(): Promise<string | null> { return (await (await clerk())?.session?.getToken()) ?? null; }
export async function signIn(back = '/dashboard') { const c = await clerk(); if (!c) throw new Error('Sign-in is not available right now.'); const u = location.origin + back; await c.redirectToSignIn({ signInForceRedirectUrl: u, signUpForceRedirectUrl: u }); }
export async function signOut() { await (await clerk())?.signOut(); go('/'); }
