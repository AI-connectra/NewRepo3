'use client';

import { useMemo, useState } from 'react';
import { disciplines, symbols } from '@/lib/taxonomy';
import { ProjectCard } from '@/components/project-card';
import { Icon } from '@/components/icon';
import type { Project } from '@/lib/catalog';

const size = 18;

export default function Catalog({
  rows,
  initialDiscipline,
  initialDifficulty,
  initialResearch,
}: {
  rows: Project[];
  initialDiscipline: string;
  initialDifficulty: string;
  initialResearch: boolean;
}) {
  const [research, setResearch] = useState(initialResearch);
  const [q, setQ] = useState('');
  const [discipline, setDiscipline] = useState(
    initialDiscipline in disciplines ? initialDiscipline : '',
  );
  const [difficulty, setDifficulty] = useState(
    ['Beginner', 'Intermediate', 'Advanced'].includes(initialDifficulty)
      ? initialDifficulty
      : '',
  );
  const [method, setMethod] = useState('');
  const [duration, setDuration] = useState('');
  const [data, setData] = useState('');
  const [hardware, setHardware] = useState('');
  const [page, setPage] = useState(1);

  function guide(p: Project, k: string) {
    return String(
      (p.data.guide as Record<string, unknown> | undefined)?.[k] || 'Unspecified',
    );
  }

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const k of Object.keys(disciplines)) map[k] = 0;
    for (const p of rows) {
      if (p.discipline in map) map[p.discipline] += 1;
    }
    return map;
  }, [rows]);

  const options = (k: string) =>
    Array.from(new Set(rows.map((p) => guide(p, k)))).sort();
  const durations = Array.from(
    new Set(rows.map((p) => p.data.duration || 'Self-paced')),
  ).sort();

  const filtered = useMemo(
    () =>
      rows.filter(
        (p) =>
          (!research || p.data.researchFocus === true) &&
          (!discipline || p.discipline === discipline) &&
          (!difficulty || p.data.difficulty === difficulty) &&
          (!method || guide(p, 'method') === method) &&
          (!duration || (p.data.duration || 'Self-paced') === duration) &&
          (!data || guide(p, 'dataset_status') === data) &&
          (!hardware || guide(p, 'hardware') === hardware) &&
          `${p.data.title} ${p.data.summary || ''} ${disciplines[p.discipline]} ${guide(p, 'method')}`
            .toLowerCase()
            .includes(q.trim().toLowerCase()),
      ),
    [rows, research, q, discipline, difficulty, method, duration, data, hardware],
  );

  function field(
    label: string,
    value: string,
    set: (s: string) => void,
    values: string[],
  ) {
    return (
      <label>
        {label}
        <select
          value={value}
          onChange={(e) => {
            set(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All</option>
          {values.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      </label>
    );
  }

  const pages = Math.max(1, Math.ceil(filtered.length / size));

  return (
    <>
      <nav className="discipline-nav" aria-label="Browse by discipline">
        <button
          type="button"
          className={discipline === '' ? 'discipline-pill active' : 'discipline-pill'}
          aria-pressed={discipline === ''}
          onClick={() => {
            setDiscipline('');
            setPage(1);
          }}
        >
          <span>All disciplines</span>
          <span className="discipline-count">{rows.length}</span>
        </button>
        {Object.entries(disciplines).map(([k, label]) => (
          <button
            key={k}
            type="button"
            className={
              discipline === k ? 'discipline-pill active' : 'discipline-pill'
            }
            aria-pressed={discipline === k}
            onClick={() => {
              setDiscipline(k);
              setPage(1);
            }}
          >
            <Icon name={symbols[k]} size={15} />
            <span>{label}</span>
            <span className="discipline-count">{counts[k] ?? 0}</span>
          </button>
        ))}
      </nav>

      <div className="filters">
        <label className="search-wide">
          Search projects
          <input
            type="search"
            placeholder="Search titles, topics or methods…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
        </label>
        <label>
          Discipline
          <select
            value={discipline}
            onChange={(e) => {
              setDiscipline(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All disciplines</option>
            {Object.entries(disciplines).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          Project focus
          <select
            value={research ? 'research' : ''}
            onChange={(e) => {
              setResearch(e.target.value === 'research');
              setPage(1);
            }}
          >
            <option value="">All projects</option>
            <option value="research">Research-oriented</option>
          </select>
        </label>
        {field('Difficulty', difficulty, setDifficulty, [
          'Beginner',
          'Intermediate',
          'Advanced',
        ])}
        {field('Duration', duration, setDuration, durations)}
        {field('AI method', method, setMethod, options('method'))}
        {field('Dataset readiness', data, setData, options('dataset_status'))}
        {field('Hardware', hardware, setHardware, options('hardware'))}
      </div>

      <div className="results-bar">
        <strong role="status">{filtered.length} projects found</strong>
        <button
          className="button secondary small"
          onClick={() => {
            setQ('');
            setResearch(false);
            setDiscipline('');
            setDifficulty('');
            setMethod('');
            setDuration('');
            setData('');
            setHardware('');
            setPage(1);
          }}
        >
          Clear filters
        </button>
      </div>

      <div className="card-grid">
        {filtered.slice((page - 1) * size, page * size).map((p) => (
          <ProjectCard key={p.id} p={p} />
        ))}
      </div>

      {!filtered.length && (
        <p className="empty">No matches. Try removing a filter.</p>
      )}

      {pages > 1 && (
        <div className="pagination">
          <button
            className="button secondary"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>
          <span>
            Page {page} of {pages}
          </span>
          <button
            className="button secondary"
            disabled={page >= pages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}
