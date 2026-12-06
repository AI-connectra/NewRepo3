import { getCatalog } from '@/lib/catalog';
import { disciplines } from '@/lib/taxonomy';
import { Icon } from '@/components/icon';
import Catalog from './catalog';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Explore AI projects | AI Connectra',
  description:
    'Discover interdisciplinary AI capstones by subject, method, difficulty and data readiness.',
};

export default async function Projects({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { rows, preview, error } = await getCatalog();
  const params = await searchParams;
  const freeCount = rows.filter(
    (p) => p.position === 0 || p.data.free === true,
  ).length;
  const disciplineCount = Object.keys(disciplines).length;

  return (
    <main className="wrap section">
      <div className="page-intro intro-split">
        <div>
          <span className="eyebrow">AI Project Lab</span>
          <h1>Discover your next AI project</h1>
          <p style={{ marginBottom: 0 }}>
            Choose a capstone by discipline, skills, available data and compute
            requirements. Every project is a research starting point, not a
            guaranteed scientific outcome.
          </p>
        </div>

        <aside className="intro-snapshot" aria-label="Catalog summary">
          <h3>Catalog Snapshot</h3>
          <div className="snapshot-stats">
            <div className="snapshot-stat outline">
              <strong style={{ color: 'var(--teal)' }}>
                {error ? '—' : rows.length}
              </strong>
              <span>Total Capstones</span>
            </div>
            <div className="snapshot-stat outline">
              <strong>{disciplineCount}</strong>
              <span>Disciplines</span>
            </div>
            <div className="snapshot-stat outline">
              <div className="stat-top-inline">
                <strong style={{ color: 'var(--accent)' }}>
                  {error ? '—' : freeCount}
                </strong>
                <span className="mini-pill-orange">STARTER PACK</span>
              </div>
              <span>Free Starters</span>
            </div>
            <div className="snapshot-stat outline">
              <div className="stat-top-inline">
                <span style={{ color: 'var(--teal)' }}>
                  <Icon name="code" size={20} />
                </span>
                <span className="mini-pill-orange">LOCAL READY</span>
              </div>
              <span>Offline .ipynb + CSV</span>
            </div>
          </div>
        </aside>
      </div>

      {preview && (
        <p className="notice">Local seed preview — not the live catalog.</p>
      )}
      {error && (
        <p className="notice">
          Live catalog unavailable. Please try again later.
        </p>
      )}

      <Catalog
        rows={rows.map((p) => ({
          id: p.id,
          discipline: p.discipline,
          position: p.position,
          data: {
            title: p.data.title,
            summary: p.data.summary,
            difficulty: p.data.difficulty,
            duration: p.data.duration,
            researchFocus: p.data.researchFocus === true,
            free: p.data.free === true,
            guide: p.data.guide
              ? Object.fromEntries(
                  ['method', 'dataset_status', 'hardware', 'readiness'].map(
                    (k) => [k, (p.data.guide as Record<string, unknown>)[k]],
                  ),
                )
              : undefined,
          },
        }))}
        initialResearch={params.focus === 'research'}
        initialDiscipline={
          typeof params.discipline === 'string' ? params.discipline : ''
        }
        initialDifficulty={
          typeof params.difficulty === 'string' ? params.difficulty : ''
        }
      />
    </main>
  );
}
