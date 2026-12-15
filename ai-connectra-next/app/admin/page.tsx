'use client';

import { authClient } from '@/lib/auth-client';
import { useEffect, useState } from 'react';
import PlatformAdmin, { type AdminProjectRow } from './platform';

export default function Admin() {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user.id || '';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rows, setRows] = useState<AdminProjectRow[]>([]);
  const [message, setMessage] = useState('');
  const [authorized, setAuthorized] = useState(false);

  async function api(path: string, init: RequestInit = {}) {
    const r = await fetch('/api/admin/' + path, {
      ...init,
      headers: init.headers,
    });
    const j = await r.json();
    if (!r.ok) throw Error(j.error || 'Request failed');
    return j;
  }

  async function refresh() {
    try {
      setRows(await api('projects'));
      setAuthorized(true);
      setMessage('Catalog loaded');
    } catch (e) {
      setAuthorized(false);
      setRows([]);
      setMessage(String(e));
    }
  }

  useEffect(() => {
    let cancelled = false;
    setAuthorized(false);
    setRows([]);
    if (userId) {
      api('projects')
        .then((r) => {
          if (!cancelled) {
            setRows(r);
            setAuthorized(true);
            setMessage('Catalog loaded');
          }
        })
        .catch((e) => {
          if (!cancelled) setMessage(String(e));
        });
    }
    return () => {
      cancelled = true;
    };
  }, [userId]);

  async function run(fn: () => Promise<void>) {
    try {
      await fn();
    } catch (e) {
      setMessage(String(e));
    }
  }

  async function signOut() {
    await run(async () => {
      const { error } = await authClient.signOut();
      if (error) throw Error(error.message || 'Account request failed');
    });
  }

  if (!isPending && userId && authorized) {
    return (
      <main className="wrap">
        <PlatformAdmin
          key={userId}
          rows={rows}
          refreshProjects={refresh}
          onSignOut={signOut}
          userEmail={session?.user.email}
        />
      </main>
    );
  }

  return (
    <main className="platform" style={{ maxWidth: 1200, margin: '30px auto', padding: 20 }}>
      <h1>AI Connectra Administration</h1>
      <a className="button secondary" href="/research-lab/review">Research Lab teaching & review</a>
      <p>
        <a href="/">Return to catalog</a>
      </p>
      <p role="status">{message}</p>
      {isPending ? (
        <p>Loading account…</p>
      ) : !userId ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void run(async () => {
              const { error } = await authClient.signIn.email({
                email,
                password,
              });
              if (error) throw Error(error.message || 'Account request failed');
              setPassword('');
            });
          }}
        >
          <label>
            Email{' '}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            Password{' '}
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <button>Sign in</button>
        </form>
      ) : (
        <section>
          <h2>Administrator authorization required</h2>
          <p>
            Only accounts on the server-side administrator allowlist can access
            this console.
          </p>
          <button onClick={() => void refresh()}>Check access</button>
          <button onClick={() => void signOut()}>Sign out</button>
        </section>
      )}
    </main>
  );
}
