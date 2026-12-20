'use client';
import { useState } from 'react';
import Link from 'next/link';
import { disciplines } from '@/lib/taxonomy';
import { sections } from '@/lib/lab';
type Card = {
  id: string;
  title: string;
  domain: string;
  level?: string;
  duration?: string;
  summary?: string;
  free: boolean;
  enrolled: boolean;
  method?: string;
  dataset?: string;
  count: number;
};
export default function Explore({ rows }: { rows: Card[] }) {
  const [q, search] = useState(''),
    [domain, filter] = useState(''),
    [level, difficulty] = useState(''),
    [mode, show] = useState('All projects'),
    [limit, more] = useState(12),
    [sort, order] = useState('Featured');
  const list = rows.filter(
    (r) =>
      (!domain || domain === r.domain) &&
      (!level || level === r.level) &&
      (mode === 'All projects' ||
        (mode === 'My work'
          ? r.enrolled || r.count >= 0
          : mode === 'Free'
            ? r.free
            : !r.free)) &&
      [r.title, r.summary, r.method, r.dataset, disciplines[r.domain]]
        .join(' ')
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  if (sort === 'Title') list.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === 'Progress') list.sort((a, b) => b.count - a.count);
  return (
    <>
      <div className="tools">
        <input
          aria-label="Search projects"
          placeholder="Search topics or methods"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Discipline"
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">All disciplines</option>
          {Object.entries(disciplines).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <select
          aria-label="Difficulty"
          onChange={(e) => difficulty(e.target.value)}
        >
          <option value="">All levels</option>
          {Array.from(new Set(rows.map((r) => r.level)))
            .filter(Boolean)
            .map((v) => (
              <option key={v}>{v}</option>
            ))}
        </select>
        <select aria-label="Access" onChange={(e) => show(e.target.value)}>
          {['All projects', 'My work', 'Free', 'Premium'].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <select aria-label="Sort" onChange={(e) => order(e.target.value)}>
          {['Featured', 'Title', 'Progress'].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </div>
      <p aria-live="polite">{list.length} projects</p>
      <div className="labcards">
        {list.slice(0, limit).map((r) => (
          <article className="plain-card" key={r.id}>
            <span className="eyebrow">
              {r.enrolled ? 'Enrolled' : r.free ? 'Free · Enroll required' : 'Enroll & Unlock'} · {r.level}
            </span>
            <h2>{r.title}</h2>
            <p>{r.summary}</p>
            <small>
              {disciplines[r.domain]} · {r.duration} · {r.dataset} · 6 chapters
            </small>
            {r.count >= 0 && <progress value={r.count} max={sections.length} />}
            <div className="actions">
              {r.enrolled ? (
                <Link
                  className="button primary small"
                  href={'/research-lab/' + r.id}
                >
                  {r.count >= 0 ? 'Resume Lab' : 'Open Research Lab'}
                </Link>
              ) : (
                <Link
                  className="button secondary small"
                  href={'/projects/' + r.id}
                >
                  {r.free ? 'Enroll to Open Lab →' : 'Unlock & Enroll →'}
                </Link>
              )}
              {r.id !== 'churn-lab' ? (
                <Link href={'/projects/' + r.id}>Details & save</Link>
              ) : (
                <a href="/churn-lab.ipynb" download>
                  Notebook ↓
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
      {list.length > limit && (
        <button onClick={() => more(limit + 12)}>Show more</button>
      )}
    </>
  );
}
