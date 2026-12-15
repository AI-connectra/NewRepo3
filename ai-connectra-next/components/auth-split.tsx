'use client';

import {GoogleAccess} from './google-access';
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
  const [showPassword, setShowPassword] = useState(false);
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
                setShowPassword(false);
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
                setShowPassword(false);
                report('');
              }}
            >
              Create account
            </button>
          </div>

          <h1 className="auth-split-title">
            {mode === 'signin' ? 'Welcome back' : 'Create your account'}
          </h1>

          <GoogleAccess login={redirectTo} disabled={busy}/>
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
              <div className="auth-password-wrap">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  minLength={8}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-6.94" />
                      <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.79 21.79 0 0 1-2.16 3.19" />
                      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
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

