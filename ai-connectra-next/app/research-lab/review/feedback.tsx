'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
export default function Feedback(props: {
  id: string;
  project: string;
  feedback: string;
  approved: boolean;
}) {
  const router = useRouter();
  const [status, set] = useState('');
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        set('Sending…');
        try {
          const r = await fetch('/api/lab', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...props,
              action: 'review',
              feedback: f.get('feedback'),
              approved: f.has('approved'),
            }),
          });
          set(r.ok ? 'Feedback saved' : (await r.json()).error);
          if (r.ok) router.refresh();
        } catch {
          set('Unable to save. Retry.');
        }
      }}
    >
      <textarea
        aria-label="Feedback"
        name="feedback"
        defaultValue={props.feedback}
        required
        maxLength={5000}
      />
      <label>
        <input
          type="checkbox"
          name="approved"
          defaultChecked={props.approved}
        />{' '}
        Approve this version
      </label>{' '}
      <button disabled={status === 'Sending…'}>Send feedback</button>{' '}
      <span role="status">{status}</span>
    </form>
  );
}
