'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/icon';

export type CourseSummary = {
  id: string;
  title: string;
  description: string;
  premium: boolean;
  lessons: { id: string; title: string }[];
};

export default function CourseCatalog({ courses }: { courses: CourseSummary[] }) {
  const [tier, setTier] = useState<'all' | 'free' | 'premium'>('all');
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return courses.filter((c) => {
      if (tier === 'free' && c.premium) return false;
      if (tier === 'premium' && !c.premium) return false;
      if (!query) return true;
      return `${c.title} ${c.description} ${c.lessons.map((l) => l.title).join(' ')}`
        .toLowerCase()
        .includes(query);
    });
  }, [courses, tier, q]);

  const freeCount = courses.filter((c) => !c.premium).length;
  const premiumCount = courses.filter((c) => c.premium).length;

  return (
    <>
      <div className="course-filter-bar">
        <div className="discipline-nav" style={{ margin: 0 }}>
          <button
            type="button"
            className={tier === 'all' ? 'discipline-pill active' : 'discipline-pill'}
            aria-pressed={tier === 'all'}
            onClick={() => setTier('all')}
          >
            <span>All Courses</span>
            <span className="discipline-count">{courses.length}</span>
          </button>
          <button
            type="button"
            className={tier === 'free' ? 'discipline-pill active' : 'discipline-pill'}
            aria-pressed={tier === 'free'}
            onClick={() => setTier('free')}
          >
            <span>Free</span>
            <span className="discipline-count">{freeCount}</span>
          </button>
          <button
            type="button"
            className={tier === 'premium' ? 'discipline-pill active' : 'discipline-pill'}
            aria-pressed={tier === 'premium'}
            onClick={() => setTier('premium')}
          >
            <span>Premium</span>
            <span className="discipline-count">{premiumCount}</span>
          </button>
        </div>

        <input
          type="search"
          aria-label="Search courses"
          className="field"
          style={{ maxWidth: 300 }}
          placeholder="Search courses or lessons…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {!filtered.length ? (
        <p className="empty">No matching courses found.</p>
      ) : (
        <div className="course-grid">
          {filtered.map((c) => (
            <article className="project-card" key={c.id}>
              <div className="project-meta">
                <span className={c.premium ? 'tag tag-accent' : 'tag tag-teal'}>
                  {c.premium ? 'Premium subscription' : 'Free'}
                </span>
                <span className="tag">{c.lessons.length} lessons</span>
              </div>
              <h2 style={{ fontSize: '1.3rem', margin: '4px 0 0' }}>
                <Link href={'/courses/' + encodeURIComponent(c.id)}>
                  {c.title}
                </Link>
              </h2>
              <p style={{ WebkitLineClamp: 3 }}>{c.description}</p>

              {c.lessons.length > 0 && (
                <ol
                  style={{
                    margin: '4px 0 8px',
                    paddingLeft: 18,
                    fontSize: '0.86rem',
                    color: 'var(--muted)',
                  }}
                >
                  {c.lessons.slice(0, 3).map((l) => (
                    <li key={l.id}>{l.title}</li>
                  ))}
                  {c.lessons.length > 3 && (
                    <li style={{ listStyle: 'none', marginTop: 4 }}>
                      +{c.lessons.length - 3} more lessons
                    </li>
                  )}
                </ol>
              )}

              <div className="card-end">
                <Link
                  className="button primary small"
                  href={'/courses/' + encodeURIComponent(c.id)}
                >
                  Open Course <Icon name="arrow" size={15} />
                </Link>
                <Link href="/student">Student workspace</Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
