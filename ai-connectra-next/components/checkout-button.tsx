'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/icon';

export function CheckoutButton({
  isSignedIn,
  hasSubscription,
  hasAccess,
  billingEnabled,
  projectId,
}: {
  isSignedIn: boolean;
  hasSubscription: boolean;
  hasAccess: boolean;
  billingEnabled: boolean;
  projectId?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function goToBilling(endpoint: 'checkout' | 'portal') {
    setBusy(true);
    setError('');
    try {
      const r = await fetch(`/api/billing/${endpoint}`, { method: 'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({projectId}) });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.url) {
        throw Error(j?.error || 'Payment service is unavailable right now.');
      }
      const u = new URL(j.url);
      if (u.protocol !== 'https:') throw Error('Invalid payment URL');
      location.assign(u.href);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {error && (
        <p role="status" className="notice">
          {error}
        </p>
      )}
      <div className="actions" style={{ flexWrap: 'wrap', marginTop: 14 }}>
        {!isSignedIn ? (
          <Link
            className="button primary"
            href={
              projectId
                ? '/student?project=' + encodeURIComponent(projectId)
                : '/student'
            }
          >
            Sign in to Proceed to Payment <Icon name="arrow" size={16} />
          </Link>
        ) : hasAccess ? (
          <>
          <Link className="button primary" href={projectId?'/projects/'+encodeURIComponent(projectId):'/projects'}>
              Open Your Project <Icon name="arrow" size={16} />
            </Link>
            {hasSubscription&&<button
              type="button"
              className="button secondary"
              disabled={busy}
              onClick={() => void goToBilling('portal')}
            >
              {busy ? 'Opening Portal…' : 'Manage Subscription'}
            </button>}
          </>
        ) : billingEnabled && projectId ? (
          <button
            type="button"
            className="button primary"
            disabled={busy}
            onClick={() => void goToBilling('checkout')}
          >
            {busy ? 'Redirecting to Payment…' : 'Proceed to Payment'}
          </button>
        ) : (
          <>
            <Link className="button primary" href="/contact">
              Contact for Enrollment <Icon name="arrow" size={16} />
            </Link>
            <Link className="button secondary" href="/student?tab=Account">
              Account &amp; Billing Status
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
