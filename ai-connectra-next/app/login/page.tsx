'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import { AuthSplitCard } from '@/components/auth-split';
import {safeAuthReturn} from '@/lib/auth-return';

export default function LoginPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user.id || '';
  const [nextPath, setNextPath] = useState('/student');
  const [nextReady,setNextReady]=useState(false);

  useEffect(() => {
    const rawNext = new URLSearchParams(location.search).get('next') || '';
    setNextPath(safeAuthReturn(rawNext));
    setNextReady(true);
  }, []);

  useEffect(() => {
    if (nextReady && !isPending && userId) {
      fetch('/api/admin/platform', { cache: 'no-store' })
        .then((r) => {
          router.replace(r.ok && nextPath==='/student' ? '/admin' : nextPath);
        })
        .catch(() => {
          router.replace(nextPath);
        });
    }
  }, [isPending, userId, nextPath, nextReady, router]);

  if (!nextReady || isPending || userId) {
    return (
      <main className="platform auth-page">
        <p>{userId ? 'Redirecting to your workspace…' : 'Loading…'}</p>
      </main>
    );
  }

  return (
    <main className="platform auth-page">
      <AuthSplitCard redirectTo={nextPath} />
    </main>
  );
}
