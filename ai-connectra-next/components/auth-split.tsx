'use client';

import Link from 'next/link';
import { useState } from 'react';
import { authClient } from '@/lib/auth-client';
import { Icon } from '@/components/icon';
import {safeAuthReturn} from '@/lib/auth-return';

type Mode = 'signin' | 'signup';

export function AuthSplitCard({
  onNotice,
  initialMode = 'signin',
  redirectTo = '/student',
}: {
  onNotice?: (message: string) => void;
  initialMode?: Mode;
  redirectTo?: string;
}) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  function report(text: string) {
    setMsg(text);
    onNotice?.(text);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    report('');
    try {
      if (mode === 'signin') {
        const { error } = await authClient.signIn.email({ email, password });
        if (error) throw Error(error.message || 'Sign in failed');
        setPassword('');
        const check = await fetch('/api/admin/platform', { cache: 'no-store' }).catch(() => null);
        if (check?.ok && safeAuthReturn(redirectTo)==='/student') {
          location.assign('/admin');
          return;
        }
        location.assign(safeAuthReturn(redirectTo));
      } else {
        const displayName = name.trim() || email.split('@')[0];
        const { error } = await authClient.signUp.email({
          email,
          password,
          name: displayName,
        });
        if (error) throw Error(error.message || 'Account creation failed');
        setPassword('');
        report('Account created. You can now sign in.');
        setMode('signin');
      }
    } catch (err) {
      report(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleForgotPassword() {
    if (!email.trim()) {
      report('Enter your email address first to reset your password.');
      return;
    }
    setBusy(true);
    report('');
    try {
      const { error } = await authClient.requestPasswordReset({
        email,
        redirectTo: location.origin + '/reset-password',
      });
      if (error) throw Error(error.message || 'Unable to send reset email');
      report('Check your email for reset instructions.');
    } catch (err) {
      report(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-split-wrap" aria-label="Account authentication">
      <div className="auth-split-card">
        <div className="auth-split-left">
          <div className="auth-split-brand">
            <span className="auth-split-logo" aria-hidden="true">
              <Icon name="network" size={20} />
            </span>
            <span>AI Connectra</span>
          </div>

          <div className="auth-mode-tabs" aria-label="Authentication mode">
            <button
              type="button"
              aria-pressed={mode === 'signin'}
              className={mode === 'signin' ? 'auth-mode-tab active' : 'auth-mode-tab'}
              onClick={() => {
                setMode('signin');
                report('');
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              aria-pressed={mode === 'signup'}
              className={mode === 'signup' ? 'auth-mode-tab active' : 'auth-mode-tab'}
              onClick={() => {
                setMode('signup');
                report('');
              }}
            >
              Create account
            </button>
          </div>

          <h1 className="auth-split-title">
            {mode === 'signin' ? 'Welcome back' : 'Create your account'}
          </h1>

          {msg && (
            <p role="status" className="auth-split-status">
              {msg}
            </p>
          )}

          <form className="auth-split-form" onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <label className="auth-field">
                <span>Full name</span>
                <input
                  type="text"
                  autoComplete="name"
                  maxLength={80}
                  placeholder="Alex Hossain"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
            )}

            <label className="auth-field">
              <span>Email</span>
              <input
                type="email"
                autoComplete="email"
                required
                placeholder="alex@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <div className="auth-field">
              <div className="auth-field-row">
                <label htmlFor="auth-password">Password</label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    className="auth-forgot-link"
                    disabled={busy}
                    onClick={handleForgotPassword}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                id="auth-password"
                type="password"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                minLength={8}
                required
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="auth-submit-btn" disabled={busy}>
              {busy
                ? 'Please wait…'
                : mode === 'signin'
                  ? 'Sign in to Workspace'
                  : 'Create account'}
            </button>
          </form>

          <p className="auth-split-foot">
            Continue <Link href="/academy">free Academy</Link> without account
          </p>
        </div>

        <div className="auth-split-right" aria-hidden="true">
          <div className="auth-right-mesh" />
          <div className="auth-right-content">
            <h2>
              Empowering your
              <span>workflow</span>
            </h2>

            <ul className="auth-right-list">
              <li>
                <span className="auth-right-icon">
                  <Icon name="chart" size={16} />
                </span>
                <span>Track 5-stage project milestones</span>
              </li>
              <li>
                <span className="auth-right-icon">
                  <Icon name="book" size={16} />
                </span>
                <span>Unlock downloaded notebooks &amp; CSVs</span>
              </li>
              <li>
                <span className="auth-right-icon">
                  <Icon name="check" size={16} />
                </span>
                <span>Sync course lesson progress</span>
              </li>
            </ul>
          </div>
          <p className="auth-right-caption">AI Connectra Workspace</p>
        </div>
      </div>
    </section>
  );
}

