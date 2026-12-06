'use client';

import { useEffect, useState } from 'react';

export function ReviewForm({
  project,
}: {
  project: { id: string; data: Record<string, unknown> };
}) {
  const [role, setRole] = useState('Technical');
  const [note, setNote] = useState('');
  const [status, setStatus] = useState('');
  const [entries, setEntries] = useState<
    { role: string; note: string; createdAt: string }[]
  >([]);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/admin/reviews?id=' + encodeURIComponent(project.id), {
      signal: controller.signal,
    })
      .then(async (r) => {
        if (r.ok) setEntries(await r.json());
        else setEntries([]);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setStatus('Saved reviews could not be loaded.');
        }
      });
    return () => controller.abort();
  }, [project.id, version]);

  return (
    <div className="review-box">
      <h4 style={{ margin: '0 0 8px', fontSize: '1rem' }}>
        Sign off the saved guide
      </h4>

      {entries.length > 0 && (
        <div style={{ display: 'grid', gap: 8, marginBottom: 12 }}>
          {entries.map((entry) => (
            <div key={entry.role} className="spec-item" style={{ padding: '10px 12px' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                <span className="admin-badge ok">{entry.role}</span>
                <small className="muted">{entry.createdAt.slice(0, 10)}</small>
              </div>
              <p style={{ margin: 0, fontSize: '0.88rem' }}>{entry.note}</p>
            </div>
          ))}
        </div>
      )}

      <div className="admin-form-grid" style={{ marginTop: 8 }}>
        <label style={{ gridColumn: '1 / -1' }}>
          Review type
          <select
            className="field"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option>Technical</option>
            <option>Academic</option>
          </select>
        </label>
        <label style={{ gridColumn: '1 / -1' }}>
          Review record
          <textarea
            className="field"
            rows={3}
            value={note}
            maxLength={2000}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Identify the data, references or notebook run you inspected and record your conclusion."
          />
        </label>
      </div>

      <button
        type="button"
        className="button primary small"
        disabled={!note.trim()}
        onClick={async () => {
          try {
            const res = await fetch('/api/admin/reviews', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                id: project.id,
                data: project.data,
                role,
                note,
              }),
            });
            const result = await res.json();
            setStatus(
              res.ok ? 'Review recorded for this version.' : result.error,
            );
            if (res.ok) {
              setNote('');
              setVersion((v) => v + 1);
            }
          } catch {
            setStatus('Review could not be saved.');
          }
        }}
      >
        Record {role.toLowerCase()} approval
      </button>

      {status && (
        <p role="status" className="notice" style={{ marginTop: 10, marginBottom: 0 }}>
          {status}
        </p>
      )}
    </div>
  );
}
