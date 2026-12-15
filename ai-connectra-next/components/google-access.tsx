'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { authClient } from '@/lib/auth-client';
import { safeAuthReturn } from '@/lib/auth-return';

export function GoogleAccess({
  login,
  disabled,
  children,
  fallback,
}: {
  login?: string;
  disabled?: boolean;
  children?: ReactNode;
  fallback?: ReactNode;
}) {
  const [status, set] = useState('loading');
  const [message, notify] = useState('');
  const [busy, wait] = useState(false);
  const { data: session } = authClient.useSession();
  useEffect(() => {
    let active = true;
    if (new URLSearchParams(location.search).has('error'))
      notify(
        login
          ? 'Google sign-in did not finish. Existing students can sign in with their password and link Google from the dashboard.'
          : 'Google connection did not finish. Use the same email as your student account.',
      );
    fetch('/api/lab/drive', { cache: 'no-store' })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const data = await r.json();
        if (active)
          set(!data.enabled ? 'off' : data.connected ? 'connected' : 'ready');
      })
      .catch(() => {
        if (active) set('error');
      });
    return () => {
      active = false;
    };
  }, [login, session?.user.id]);
  if (status === 'off') return <>{fallback}</>;
  if (status === 'loading') return null;
  if (status === 'error')
    return (
      <p role="status">Google connection unavailable. Refresh to try again.</p>
    );
  const connected = status === 'connected';
  async function start() {
    wait(true);
    notify('');
    try {
      const back =
        location.pathname +
        (location.pathname.startsWith('/research-lab/') ? '?notebook=1' : '');
      const result = login
        ? await authClient.signIn.social({
            provider: 'google',
            callbackURL: safeAuthReturn(login),
            errorCallbackURL:
              '/login?next=' + encodeURIComponent(safeAuthReturn(login)),
          })
        : await authClient.linkSocial({
            provider: 'google',
            callbackURL: back,
            errorCallbackURL: back,
            loginHint: session?.user.email,
            additionalParams: { prompt: 'consent' },
          });
      if (result.error)
        throw Error(result.error.message || 'Google authorization failed.');
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Please retry.');
      wait(false);
    }
  }
  return (
    <div style={{ marginBlock: 12 }}>
      {connected && !login && (
        <>
          <strong>Google Drive connected</strong>
          <div className="actions">{children}</div>
        </>
      )}
      <button
        type="button"
        className="button secondary"
        disabled={busy || disabled}
        onClick={start}
      >
        {busy
          ? 'Opening Google…'
          : login
            ? 'Continue with Google'
            : connected
              ? 'Refresh Google access'
              : 'Connect Google Drive & Colab'}
      </button>
      {!connected && (
        <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>
          {login
            ? 'Use Google to sign in and authorize Drive for lab notebooks.'
            : 'Link the Google account matching your student email to reuse Drive access on future visits.'}
        </p>
      )}
      {message && <p role="alert">{message}</p>}
    </div>
  );
}
