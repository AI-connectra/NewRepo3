'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/icon';
import type { Guide } from '@/lib/guide';
import type { Practice } from '@/lib/practice';

type Props = {
  projectId: string;
  projectTitle: string;
  overviewText: string;
  problemText?: string;
  scopeNote?: string;
  challengeText?: string;
  dataPipelineText?: string;
  prerequisitesText?: string;
  techStack: string[];
  hardwareTarget?: string;
  aiTechniqueText?: string;
  performanceMetricsText?: string;
  guide?: Guide;
  practice?: Practice;
  tested: boolean;
  hasNotebook: boolean;
  galleryCaption?: string;
  galleryImages?: { src: string; label: string }[];
  mentorSlot: ReactNode;
};

const PHASES = [
  { id: 'scope', num: '1', label: 'Scope & Hypothesis' },
  { id: 'data', num: '2', label: 'Data & Setup' },
  { id: 'build', num: '3', label: 'Method & Build' },
  { id: 'evaluate', num: '4', label: 'Evaluate & Deliver' },
  { id: 'rubric', num: '5', label: 'Rubric & Mentor' },
] as const;

type PhaseId = (typeof PHASES)[number]['id'];

const safeUrl = (s: string) => /^https:\/\//i.test(s);

function PlainList({
  items,
  ordered = false,
}: {
  items?: string[];
  ordered?: boolean;
}) {
  const Tag = ordered ? 'ol' : 'ul';
  return items?.length ? (
    <Tag>
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </Tag>
  ) : (
    <p className="muted">Pending editorial review.</p>
  );
}

function shortCriterion(text: string, idx: number): string {
  const clean = text.replace(/\.$/, '').trim();
  const words = clean.split(/\s+/).slice(0, 4).join(' ');
  return words.length > 26 ? `Criterion ${idx + 1}` : words;
}

export function ProjectWorkspace({
  projectId,
  projectTitle,
  overviewText,
  problemText,
  scopeNote,
  challengeText,
  dataPipelineText,
  prerequisitesText,
  techStack,
  hardwareTarget,
  aiTechniqueText,
  performanceMetricsText,
  guide,
  practice,
  tested,
  hasNotebook,
  galleryCaption,
  galleryImages,
  mentorSlot,
}: Props) {
  const [activePhase, setActivePhase] = useState<PhaseId>('scope');
  const [doneSteps, setDoneSteps] = useState<number[]>([]);
  const [doneRubric, setDoneRubric] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);

  const storageKey = `connectra-workspace-${projectId}`;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          steps?: number[];
          rubric?: number[];
        };
        if (Array.isArray(parsed.steps)) setDoneSteps(parsed.steps);
        if (Array.isArray(parsed.rubric)) setDoneRubric(parsed.rubric);
      }
    } catch {
      // Ignore storage read errors
    }
  }, [storageKey]);

  function persist(nextSteps: number[], nextRubric: number[]) {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ steps: nextSteps, rubric: nextRubric }),
      );
    } catch {
      // Ignore storage write errors
    }
  }

  function toggleStep(idx: number) {
    const next = doneSteps.includes(idx)
      ? doneSteps.filter((i) => i !== idx)
      : [...doneSteps, idx];
    setDoneSteps(next);
    persist(next, doneRubric);
  }

  function toggleRubric(idx: number) {
    const next = doneRubric.includes(idx)
      ? doneRubric.filter((i) => i !== idx)
      : [...doneRubric, idx];
    setDoneRubric(next);
    persist(doneSteps, next);
  }

  function resetProgress() {
    setDoneSteps([]);
    setDoneRubric([]);
    persist([], []);
  }

  async function copyInputs() {
    if (!practice?.inputs.length) return;
    try {
      await navigator.clipboard.writeText(practice.inputs.join(', '));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  }

  const implSteps = guide?.implementation || [];
  const rubricItems = guide?.rubric || [];
  const totalPoints = rubricItems.reduce((sum, r) => sum + r.points, 0) || 100;
  const earnedPoints = rubricItems.reduce(
    (sum, r, idx) => (doneRubric.includes(idx) ? sum + r.points : sum),
    0,
  );

  const totalChecklist = implSteps.length + rubricItems.length;
  const completedChecklist = doneSteps.length + doneRubric.length;
  const progressPct = totalChecklist
    ? Math.round((completedChecklist / totalChecklist) * 100)
    : 0;

  const currentIdx = PHASES.findIndex((p) => p.id === activePhase);
  const prevPhase = currentIdx > 0 ? PHASES[currentIdx - 1] : null;
  const nextPhase =
    currentIdx < PHASES.length - 1 ? PHASES[currentIdx + 1] : null;

  function switchPhase(id: PhaseId) {
    setActivePhase(id);
    const el = document.getElementById('workspace-top');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div id="workspace-top">
      <div className="phase-tabs" role="tablist" aria-label="Project phases">
        {PHASES.map((phase) => (
          <button
            key={phase.id}
            type="button"
            role="tab"
            id={`tab-${phase.id}`}
            aria-selected={activePhase === phase.id}
            aria-controls={`panel-${phase.id}`}
            className={
              activePhase === phase.id ? 'phase-tab active' : 'phase-tab'
            }
            onClick={() => setActivePhase(phase.id)}
          >
            <span>
              {phase.num}. {phase.label}
            </span>
            {activePhase === phase.id && (
              <span className="phase-badge">{phase.num}</span>
            )}
          </button>
        ))}
      </div>

      <div className="detail-grid">
        <div
          role="tabpanel"
          id={`panel-${activePhase}`}
          aria-labelledby={`tab-${activePhase}`}
        >
          {activePhase === 'scope' && (
            <>
              <section
                className="plain-card detail-section card-teal-accent"
                id="question"
              >
                <h2>Research Question &amp; Hypothesis</h2>
                <p>{guide?.research_question || challengeText || overviewText}</p>
                {problemText && <p className="muted">{problemText}</p>}
                {scopeNote && <p className="notice">{scopeNote}</p>}
              </section>

              <section className="plain-card detail-section" id="checklist">
                <h2>Interactive Phase Checklist</h2>
                {implSteps.length > 0 ? (
                  <ul className="checklist">
                    {implSteps.slice(0, 4).map((step, i) => {
                      const isChecked = doneSteps.includes(i);
                      return (
                        <li key={i}>
                          <label
                            className={
                              isChecked
                                ? 'checklist-item checked'
                                : 'checklist-item'
                            }
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleStep(i)}
                            />
                            <span className="checklist-text">{step}</span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="muted">Pending editorial review.</p>
                )}
              </section>

              <section className="plain-card detail-section" id="overview">
                <h2>Overview &amp; Scientific Background</h2>
                <p>{overviewText}</p>
                <p>
                  {guide?.background ||
                    'Domain background needs editorial review.'}
                </p>
                <h3>Learning objectives</h3>
                <PlainList items={guide?.learning_objectives} />
              </section>
            </>
          )}

          {activePhase === 'data' && (
            <section
              className="plain-card detail-section card-teal-accent"
              id="dataset"
            >
              <h2>Dataset and Prerequisites</h2>
              <p>{guide?.dataset || dataPipelineText}</p>

              {practice && (
                <>
                  <h3>Starter dataset</h3>
                  <p>{practice.activity}</p>
                  <dl className="spec-grid">
                    <div className="spec-item">
                      <dt>Records and format</dt>
                      <dd>
                        {practice.records.toLocaleString('en-US')} rows ·{' '}
                        {practice.kind} · {practice.format} export &amp; import
                      </dd>
                    </div>
                    <div className="spec-item">
                      <dt>Independent unit</dt>
                      <dd>{practice.group}</dd>
                    </div>
                    <div className="spec-item">
                      <dt>
                        Inputs
                        <button
                          type="button"
                          className="copy-inline"
                          onClick={copyInputs}
                        >
                          {copied ? 'Copied' : 'Copy'}
                        </button>
                      </dt>
                      <dd>{practice.inputs.join(', ')}</dd>
                    </div>
                    <div className="spec-item">
                      <dt>Outcome or labels</dt>
                      <dd>{practice.output}</dd>
                    </div>
                    <div className="spec-item" style={{ gridColumn: '1 / -1' }}>
                      <dt>License and limitations</dt>
                      <dd>
                        {practice.license}. {practice.scope}
                      </dd>
                    </div>
                  </dl>
                  {practice.file && /^[a-z-]+$/.test(practice.file) && (
                    <p>
                      <a download href={'/datasets/' + practice.file + '.csv'}>
                        Download source CSV
                      </a>{' '}
                      ·{' '}
                      <a href="/datasets/credits.json">
                        Attribution and transformations
                      </a>
                    </p>
                  )}
                </>
              )}

              <h3>Data source</h3>
              <p>
                {guide?.source?.url && safeUrl(guide.source.url) ? (
                  <a href={guide.source.url} target="_blank" rel="noreferrer">
                    {guide.source.name}
                  </a>
                ) : (
                  guide?.source?.name || 'Not selected'
                )}
              </p>
              <p className="muted">
                {guide?.source?.notes ||
                  'Confirm access, license, size and provenance.'}
              </p>

              <h3>Prerequisites</h3>
              <p>{guide?.prerequisites || prerequisitesText}</p>

              <h3>Tools and hardware</h3>
              {techStack.length > 0 && (
                <div className="pill-list" aria-label="Technology stack">
                  {techStack.map((tool, i) => (
                    <span className="pill" key={i}>
                      {tool}
                    </span>
                  ))}
                </div>
              )}
              {hardwareTarget && <p>{hardwareTarget}</p>}
            </section>
          )}

          {activePhase === 'build' && (
            <>
              <section
                className="plain-card detail-section card-teal-accent"
                id="methods"
              >
                <h2>Baseline and Methodology</h2>
                <div className="compare-grid">
                  <div className="compare-card">
                    <h3>Baseline</h3>
                    <p>{guide?.baseline || 'Define a fair baseline.'}</p>
                  </div>
                  <div className="compare-card extension">
                    <h3>Candidate extension</h3>
                    <p>{guide?.methodology || aiTechniqueText}</p>
                  </div>
                </div>

                <h3>Project workflow</h3>
                <ol className="project-workflow" aria-label="Project workflow">
                  {(
                    guide?.workflow || [
                      'Define inputs',
                      'Prepare data',
                      'Build baseline',
                      'Evaluate',
                    ]
                  ).map((v, i) => (
                    <li key={i}>
                      <strong>Step {i + 1}</strong>
                      <div>{v}</div>
                    </li>
                  ))}
                </ol>

                {projectId === 'cs-07' &&
                  galleryImages &&
                  galleryImages.length > 0 && (
                    <details className="guide-section">
                      <summary>Existing benchmark illustration</summary>
                      <p>{galleryCaption}</p>
                      <div className="card-grid">
                        {galleryImages
                          .filter((v) =>
                            /^data:image\/(png|jpeg|webp);base64,/.test(v.src),
                          )
                          .map((v, i) => (
                            <figure key={i} style={{ margin: 0 }}>
                              <img
                                src={v.src}
                                alt={v.label}
                                style={{ width: '100%', borderRadius: 8 }}
                              />
                              <figcaption>{v.label}</figcaption>
                            </figure>
                          ))}
                      </div>
                    </details>
                  )}
              </section>

              <section className="plain-card detail-section" id="implementation">
                <h2>Full Implementation Checklist</h2>
                {tested && (
                  <p className="verified-badge">
                    <Icon name="check" size={16} /> Starter tested on the
                    supplied data and on a CSV re-import.
                  </p>
                )}

                {implSteps.length > 0 ? (
                  <ul className="checklist">
                    {implSteps.map((step, i) => {
                      const isChecked = doneSteps.includes(i);
                      return (
                        <li key={i}>
                          <label
                            className={
                              isChecked
                                ? 'checklist-item checked'
                                : 'checklist-item'
                            }
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleStep(i)}
                            />
                            <span className="checklist-text">{step}</span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="muted">Pending editorial review.</p>
                )}

                {hasNotebook && guide?.notebook && (
                  <>
                    <p className="notice">
                      {guide.notebook.label}. Adapt the input contract and
                      validation protocol before using real data.
                    </p>
                    <a
                      className="button primary"
                      href={
                        '/projects/' +
                        encodeURIComponent(projectId) +
                        '/notebook'
                      }
                      download
                    >
                      Download practice notebook
                    </a>
                  </>
                )}
              </section>
            </>
          )}

          {activePhase === 'evaluate' && (
            <>
              <section
                className="plain-card detail-section card-teal-accent"
                id="evaluation"
              >
                <h2>Evaluation Protocol</h2>
                <p>{guide?.evaluation || performanceMetricsText}</p>
                <h3>Independent validation</h3>
                <p>{guide?.validation}</p>
              </section>

              <section className="plain-card detail-section" id="deliverables">
                <h2>Expected Deliverables</h2>
                <PlainList items={guide?.deliverables} />
              </section>

              <section className="plain-card detail-section" id="extensions">
                <h2>Research Extensions &amp; Ethics</h2>
                <PlainList items={guide?.extensions} />
                <h3>Ethics and limitations</h3>
                <p>{guide?.ethics}</p>
              </section>

              <section className="plain-card detail-section" id="references">
                <h2>References and Further Reading</h2>
                <p className="muted">
                  Use the cited material to justify the baseline and validation
                  design. Record which findings apply to your population and
                  data.
                </p>
                <ul>
                  {guide?.references
                    ?.filter((r) => safeUrl(r.url))
                    .map((r, i) => (
                      <li key={i}>
                        <a href={r.url} target="_blank" rel="noreferrer">
                          {r.label}
                        </a>
                      </li>
                    ))}
                </ul>
              </section>
            </>
          )}

          {activePhase === 'rubric' && (
            <>
              <section
                className="plain-card detail-section card-teal-accent"
                id="rubric"
              >
                <h2>100-Point Assessment Rubric</h2>
                <p className="muted">
                  Check off criteria you have completed for{' '}
                  <strong>{projectTitle}</strong> to estimate your readiness
                  score: <strong>{earnedPoints} / {totalPoints} pts</strong>.
                </p>
                <table className="rubric">
                  <thead>
                    <tr>
                      <th>Done</th>
                      <th>Criterion</th>
                      <th>Points</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rubricItems.map((r, idx) => {
                      const isChecked = doneRubric.includes(idx);
                      return (
                        <tr key={`${idx}-${r.criterion}`}>
                          <td>
                            <input
                              type="checkbox"
                              aria-label={`Mark criterion ${idx + 1} complete`}
                              checked={isChecked}
                              onChange={() => toggleRubric(idx)}
                              style={{
                                width: 18,
                                height: 18,
                                accentColor: 'var(--teal)',
                                cursor: 'pointer',
                              }}
                            />
                          </td>
                          <td>{r.criterion}</td>
                          <td className="rubric-points">
                            {r.points} pts
                            <div className="rubric-track" aria-hidden="true">
                              <span
                                style={{
                                  width: `${Math.min(100, Math.round((r.points / totalPoints) * 100))}%`,
                                }}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </section>

              {mentorSlot}
            </>
          )}

          <div className="phase-footer">
            {prevPhase ? (
              <button
                type="button"
                className="button secondary"
                onClick={() => switchPhase(prevPhase.id)}
              >
                ← {prevPhase.num}. {prevPhase.label}
              </button>
            ) : (
              <span />
            )}
            {nextPhase && (
              <button
                type="button"
                className="button primary"
                onClick={() => switchPhase(nextPhase.id)}
              >
                Next: {nextPhase.num}. {nextPhase.label}{' '}
                <Icon name="arrow" size={16} />
              </button>
            )}
          </div>
        </div>

        <aside className="plain-card detail-nav">
          <h3 style={{ textTransform: 'none', letterSpacing: 0, color: 'var(--text)', fontSize: '1.05rem', marginBottom: 6 }}>
            Project Progress &amp; Quick Actions
          </h3>

          <div className="progress-inline">
            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${progressPct}%` }} />
            </div>
            <strong>{progressPct}%</strong>
          </div>

          <div className="rubric-estimator">
            <h4>Rubric Score Estimator</h4>
            {rubricItems.map((r, idx) => (
              <div className="rubric-mini-row" key={`${idx}-${r.criterion}`}>
                <span>{shortCriterion(r.criterion, idx)}</span>
                <strong>
                  {doneRubric.includes(idx) ? r.points : 0}/{r.points}
                </strong>
              </div>
            ))}
          </div>

          <div className="sidebar-actions">
            {hasNotebook && (
              <a
                className="button primary"
                href={
                  '/projects/' + encodeURIComponent(projectId) + '/notebook'
                }
                download
              >
                Download Notebook
              </a>
            )}
            <Link
              className="button secondary"
              href={'/student?project=' + encodeURIComponent(projectId)}
            >
              Save Project
            </Link>
            {completedChecklist > 0 && (
              <button
                type="button"
                className="button secondary small"
                onClick={resetProgress}
              >
                Reset Checklist
              </button>
            )}
          </div>

          <hr />
          <div className="sidebar-meta">
            <div className="sidebar-meta-item">
              <span>Data readiness</span>
              <strong>{guide?.dataset_status || 'Source to verify'}</strong>
            </div>
            <div className="sidebar-meta-item">
              <span>Compute target</span>
              <strong>{guide?.hardware || 'To be scoped'}</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
