import Link from 'next/link';
import Academy from './study';
import { stages } from '@/lib/academy';

export const metadata = { title: 'AI Academy | AI Connectra' };

export default function Page() {
  const totalModules = stages.reduce((sum, s) => sum + s.modules.length, 0);
  const flowSteps = [
    { num: '01', label: 'Python', orange: false },
    { num: '02', label: 'Math', orange: false },
    { num: '03', label: 'ML', orange: true },
    { num: '04', label: 'DL', orange: true },
    { num: '05', label: 'Research', orange: false },
    { num: '06', label: 'Ethics', orange: true },
  ];

  return (
    <main className="wrap section">
      <div className="page-intro intro-split">
        <div>
          <span className="eyebrow">AI Academy</span>
          <h1>Your learning pathway</h1>
          <p>
            Six connected stages, from Python foundations to responsible
            research and deployment. Read each lesson, complete the practical
            exercise and answer the self-check. Progress on this open pathway is
            stored in this browser.
          </p>
          <Link className="button secondary" href="/courses">
            View published courses
          </Link>
        </div>

        <aside className="intro-snapshot" aria-label="Academy pathway summary">
          <h3 className="snapshot-dot-title">
            <span className="snapshot-dot" aria-hidden="true" />
            <span>6-Stage Pathway Snapshot</span>
          </h3>
          <div className="snapshot-stats">
            <div className="snapshot-stat">
              <strong>{stages.length}</strong>
              <span>Stages</span>
            </div>
            <div className="snapshot-stat">
              <strong>{totalModules}</strong>
              <span>Modules</span>
            </div>
            <div className="snapshot-stat">
              <strong>{totalModules}</strong>
              <span>Notebooks</span>
            </div>
            <div className="snapshot-stat">
              <strong style={{ fontSize: '1.1rem' }}>Free &amp; Open</strong>
              <span>Browser Progress</span>
            </div>
          </div>
          <div className="snapshot-flow">
            {flowSteps.map((st) => (
              <div
                key={st.num}
                className={st.orange ? 'flow-pill orange' : 'flow-pill'}
              >
                <span className="flow-num">{st.num}</span>
                <span>{st.label}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>

      <Academy />
    </main>
  );
}
