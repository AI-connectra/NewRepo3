'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/icon';
import { IllustrativeResultsVisuals } from '@/components/project-visuals';
import type { Guide } from '@/lib/guide';
import type { Practice } from '@/lib/practice';
import type { HybridProjectModel, PathwayId } from '@/lib/project-template';

type Props = {
  projectId: string;
  discipline: string;
  disciplineName: string;
  projectTitle: string;
  difficulty: string;
  duration: string;
  formatLabel: string;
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
  codeSnippet?: string;
  guide?: Guide;
  practice?: Practice;
  tested: boolean;
  hasNotebook: boolean;
  locked?: boolean;
  isSignedIn?: boolean;
  isEnrolled?: boolean;
  recordedPercent?: number;
  billingEnabled?: boolean;
  galleryCaption?: string;
  galleryImages?: { src: string; label: string }[];
  hybrid: HybridProjectModel;
  mentorSlot: ReactNode;
};

const PORTAL_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'pathways', label: 'Learning Path' },
  { id: 'phases', label: 'Project Phases' },
  { id: 'resources', label: 'Resources' },
  { id: 'methodology', label: 'Methodology' },
  { id: 'evaluation', label: 'Evaluation' },
  { id: 'deliverables', label: 'Deliverables' },
  { id: 'mentor', label: 'Mentor & Rubric' },
] as const;

type TabId = (typeof PORTAL_TABS)[number]['id'];

const ROADMAP_PHASES = [
  {
    num: 1,
    icon: 'activity',
    title: 'Scope & Hypothesis',
    desc: 'Define system, cases, metrics, and research hypothesis.',
  },
  {
    num: 2,
    icon: 'database',
    title: 'Data & Setup',
    desc: 'Set up the environment and prepare training/validation data.',
  },
  {
    num: 3,
    icon: 'code',
    title: 'Method & Build',
    desc: 'Implement domain baseline and candidate AI extension.',
  },
  {
    num: 4,
    icon: 'chart',
    title: 'Evaluate & Deliver',
    desc: 'Compare models on seen and unseen regimes; analyse results.',
  },
  {
    num: 5,
    icon: 'book',
    title: 'Rubric & Mentor',
    desc: 'Review, refine, and finalise according to rubric and feedback.',
  },
] as const;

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

export function ProjectWorkspace({
  projectId,
  discipline,
  disciplineName,
  projectTitle,
  difficulty,
  duration,
  formatLabel,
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
  codeSnippet,
  guide,
  practice,
  tested,
  hasNotebook,
  locked = false,
  isSignedIn = false,
  isEnrolled = false,
  recordedPercent = 0,
  billingEnabled = false,
  galleryCaption,
  galleryImages,
  hybrid,
  mentorSlot,
}: Props) {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [activePhaseNum, setActivePhaseNum] = useState<number>(1);
  const [pathway, setPathway] = useState<PathwayId>('build');
  const [methodDepth, setMethodDepth] = useState<'beginner' | 'advanced'>('beginner');
  const [doneSteps, setDoneSteps] = useState<number[]>([]);
  const [doneDeliverables, setDoneDeliverables] = useState<number[]>([]);
  const [doneRubric, setDoneRubric] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);
  const [enrolled, setEnrolled] = useState(isEnrolled);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollError, setEnrollError] = useState('');

  useEffect(() => {
    setEnrolled(isEnrolled);
    setEnrollError('');
  }, [isEnrolled, projectId]);

  async function handleEnroll() {
    if (enrolling || enrolled) return;
    setEnrolling(true);
    setEnrollError('');
    try {
      const r = await fetch('/api/student', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'enroll', id: projectId }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw Error(j.error || 'Unable to enroll right now.');
      setEnrolled(true);
    } catch (err) {
      setEnrollError(err instanceof Error ? err.message : String(err));
    } finally {
      setEnrolling(false);
    }
  }

  function PaywallCard({ area }: { area: string }) {
    return (
      <section className="plain-card detail-section card-teal-accent">
        <span className="eyebrow">Project Access Required</span>
        <h2 style={{ marginTop: 6 }}>Unlock {area}</h2>
        <p>
          Only the <strong>first project in each discipline</strong> is open for
          free without an account. You can preview every project’s overview and
          research question, and unlock this project’s full phases, starter
          notebook, CSV dataset, 100-point rubric, and Gemini Research Mentor
          once access is granted.
        </p>
        <div className="actions" style={{ flexWrap: 'wrap', marginTop: 14 }}>
          {!isSignedIn ? (
            <>
              <Link
                className="button primary"
                href={'/pricing?project=' + encodeURIComponent(projectId)}
              >
                Unlock &amp; Payment Options <Icon name="arrow" size={16} />
              </Link>
              <Link
                className="button secondary"
                href={'/student?project=' + encodeURIComponent(projectId)}
              >
                Sign in
              </Link>
            </>
          ) : (
            <Link
              className="button primary"
              href={'/pricing?project=' + encodeURIComponent(projectId)}
            >
              View Payment &amp; Enrollment <Icon name="arrow" size={16} />
            </Link>
          )}
          <Link className="button secondary" href="/projects">
            Browse Free Starter Projects
          </Link>
        </div>
      </section>
    );
  }

  const storageKey = `connectra-workspace-${projectId}`;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          pathway?: PathwayId;
          steps?: number[];
          deliverables?: number[];
          rubric?: number[];
        };
        if (parsed.pathway && parsed.pathway in hybrid.pathways) {
          setPathway(parsed.pathway);
        }
        if (Array.isArray(parsed.steps)) setDoneSteps(parsed.steps);
        if (Array.isArray(parsed.deliverables)) {
          setDoneDeliverables(parsed.deliverables);
        }
        if (Array.isArray(parsed.rubric)) setDoneRubric(parsed.rubric);
      }
    } catch {
      // Ignore storage read errors
    }
  }, [storageKey, hybrid.pathways]);

  function persist(
    nextPathway: PathwayId,
    nextSteps: number[],
    nextDeliverables: number[],
    nextRubric: number[],
  ) {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          pathway: nextPathway,
          steps: nextSteps,
          deliverables: nextDeliverables,
          rubric: nextRubric,
        }),
      );
    } catch {
      // Ignore storage write errors
    }
  }

  function selectPathway(next: PathwayId) {
    setPathway(next);
    setDoneDeliverables([]);
    setDoneRubric([]);
    setMethodDepth(next === 'learn' ? 'beginner' : 'advanced');
    persist(next, doneSteps, [], []);
  }

  function toggleStep(idx: number) {
    const next = doneSteps.includes(idx)
      ? doneSteps.filter((i) => i !== idx)
      : [...doneSteps, idx];
    setDoneSteps(next);
    persist(pathway, next, doneDeliverables, doneRubric);
  }

  function toggleDeliverable(idx: number) {
    const next = doneDeliverables.includes(idx)
      ? doneDeliverables.filter((i) => i !== idx)
      : [...doneDeliverables, idx];
    setDoneDeliverables(next);
    persist(pathway, doneSteps, next, doneRubric);
  }

  function toggleRubric(idx: number) {
    const next = doneRubric.includes(idx)
      ? doneRubric.filter((i) => i !== idx)
      : [...doneRubric, idx];
    setDoneRubric(next);
    persist(pathway, doneSteps, doneDeliverables, next);
  }

  function resetProgress() {
    setDoneSteps([]);
    setDoneDeliverables([]);
    setDoneRubric([]);
    persist(pathway, [], [], []);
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

  function jumpToPhase(num: number) {
    setActivePhaseNum(num);
    setActiveTab('phases');
    const el = document.getElementById('workspace-top');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const activePathway = hybrid.pathways[pathway];
  const implSteps = guide?.implementation || [];
  const rubricItems = activePathway.rubric;
  const totalPoints = rubricItems.reduce((sum, r) => sum + r.points, 0) || 100;
  const earnedPoints = rubricItems.reduce(
    (sum, r, idx) => (doneRubric.includes(idx) ? sum + r.points : sum),
    0,
  );

  const totalChecklist =
    implSteps.length + activePathway.deliverables.length + rubricItems.length;
  const completedChecklist =
    doneSteps.length + doneDeliverables.length + doneRubric.length;
  const progressPct = totalChecklist
    ? Math.round((completedChecklist / totalChecklist) * 100)
    : 0;

  const learnPoints = (
    guide?.learning_objectives?.length
      ? guide.learning_objectives
      : activePathway.objectives
  ).slice(0, 5);

  const pathwayIcon: Record<PathwayId, string> = {
    learn: 'book',
    build: 'code',
    research: 'search',
  };

  return (
    <div id="workspace-top">
      <div className="portal-tabs" role="tablist" aria-label="Project sections">
        {PORTAL_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            className={activeTab === tab.id ? 'portal-tab active' : 'portal-tab'}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="detail-grid">
        <div
          role="tabpanel"
          id={`panel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
        >
          {activeTab === 'overview' && (
            <>
              <section className="plain-card detail-section" id="overview">
                <h2>Project Overview</h2>
                <p>{overviewText}</p>
                {problemText && <p className="muted">{problemText}</p>}
                {scopeNote && <p className="notice">{scopeNote}</p>}

                <div className="portal-rq-box">
                  <span className="portal-icon-circle" aria-hidden="true">
                    <Icon name="activity" size={18} />
                  </span>
                  <div>
                    <strong>Research Question</strong>
                    <p>
                      “{guide?.research_question || challengeText || overviewText}”
                    </p>
                  </div>
                </div>
              </section>

              <section className="plain-card detail-section" id="pathways-overview">
                <div className="portal-pathway-grid" role="radiogroup" aria-label="Learning pathways">
                  {(['learn', 'build', 'research'] as PathwayId[]).map((pid) => {
                    const spec = hybrid.pathways[pid];
                    const selected = pathway === pid;
                    return (
                      <button
                        key={pid}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        className={
                          selected
                            ? 'portal-pathway-card selected'
                            : 'portal-pathway-card'
                        }
                        onClick={() => selectPathway(pid)}
                      >
                        <div className="portal-pathway-head">
                          <span className="portal-icon-circle">
                            <Icon name={pathwayIcon[pid]} size={17} />
                          </span>
                          <div>
                            <h3>
                              {pid === 'learn'
                                ? 'Learn'
                                : pid === 'build'
                                  ? 'Build'
                                  : 'Research'}
                            </h3>
                            <small>{spec.title}</small>
                          </div>
                        </div>
                        <ul>
                          {spec.activities.slice(0, 3).map((act, idx) => (
                            <li key={idx}>{act}</li>
                          ))}
                        </ul>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="plain-card detail-section" id="phases-overview">
                <h2>Project Phases</h2>
                <div className="portal-roadmap">
                  {ROADMAP_PHASES.map((ph) => (
                    <button
                      key={ph.num}
                      type="button"
                      className="portal-phase-node"
                      onClick={() => jumpToPhase(ph.num)}
                    >
                      <span className="portal-phase-num">{ph.num}</span>
                      <span className="portal-phase-icon">
                        <Icon name={ph.icon} size={22} />
                      </span>
                      <strong>{ph.title}</strong>
                      <span>{ph.desc}</span>
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}

          {activeTab === 'pathways' &&
            (locked ? (
              <PaywallCard area="Learning Pathways & Objectives" />
            ) : (
            <section className="plain-card detail-section" id="learning-path">
              <h2>Three Learning Pathways</h2>
              <p className="muted">
                Select your preferred pathway. Objectives, methodology depth,
                deliverables, and the 100-point rubric adapt automatically.
              </p>

              <div className="portal-pathway-grid" role="radiogroup" aria-label="Learning pathways">
                {(['learn', 'build', 'research'] as PathwayId[]).map((pid) => {
                  const spec = hybrid.pathways[pid];
                  const selected = pathway === pid;
                  return (
                    <button
                      key={pid}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={
                        selected
                          ? 'portal-pathway-card selected'
                          : 'portal-pathway-card'
                      }
                      onClick={() => selectPathway(pid)}
                    >
                      <div className="portal-pathway-head">
                        <span className="portal-icon-circle">
                          <Icon name={pathwayIcon[pid]} size={17} />
                        </span>
                        <div>
                          <h3>{spec.badge}</h3>
                          <small>{spec.workload}</small>
                        </div>
                      </div>
                      <p style={{ fontSize: '0.85rem', margin: '4px 0 8px' }}>
                        {spec.audience}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="pathway-detail-box">
                <h3>
                  {activePathway.badge}: {activePathway.title}
                </h3>
                <p>{activePathway.summary}</p>
                <div className="compare-grid">
                  <div className="compare-card" style={{ background: '#fff' }}>
                    <h3>Pathway Objectives</h3>
                    <PlainList items={activePathway.objectives} />
                  </div>
                  <div className="compare-card" style={{ background: '#fff' }}>
                    <h3>Expected Outputs</h3>
                    <PlainList items={activePathway.outputs} />
                  </div>
                </div>
              </div>
            </section>
            ))}

          {activeTab === 'phases' &&
            (locked ? (
              <PaywallCard area="Five-Phase Project Roadmap" />
            ) : (
            <section className="plain-card detail-section" id="project-phases">
              <h2>Five-Phase Project Roadmap ({activePathway.badge})</h2>
              <p className="muted">
                Expand each phase to review objectives, activities, exercises,
                and check off completed steps.
              </p>

              {ROADMAP_PHASES.map((ph) => (
                <details
                  key={ph.num}
                  open={activePhaseNum === ph.num}
                  className="guide-section"
                  onToggle={(e) => {
                    if ((e.currentTarget as HTMLDetailsElement).open) {
                      setActivePhaseNum(ph.num);
                    }
                  }}
                >
                  <summary>
                    Phase {ph.num}: {ph.title} — <span className="muted">{ph.desc}</span>
                  </summary>

                  <div style={{ paddingTop: 12 }}>
                    {ph.num === 1 && (
                      <>
                        <p>
                          <strong>Introduction:</strong>{' '}
                          {guide?.background || overviewText}
                        </p>
                        <p>
                          <strong>Research Question:</strong>{' '}
                          {guide?.research_question || challengeText}
                        </p>
                        <p>
                          <strong>Expected Output:</strong> One-page protocol
                          defining {practice?.group || 'evaluation unit'} and{' '}
                          {practice?.output || 'target'}.
                        </p>
                      </>
                    )}

                    {ph.num === 2 && (
                      <>
                        <p>
                          <strong>Introduction:</strong>{' '}
                          {guide?.dataset || dataPipelineText}
                        </p>
                        {practice && (
                          <p>
                            <strong>Practical Exercise:</strong> Inspect the{' '}
                            {practice.records}-row {practice.format} starter (
                            <code>{practice.inputs.join(', ')}</code> →{' '}
                            <code>{practice.output}</code>).
                          </p>
                        )}
                      </>
                    )}

                    {ph.num === 3 && (
                      <>
                        <p>
                          <strong>Baseline:</strong>{' '}
                          {guide?.baseline || 'Domain & statistical baseline'}
                        </p>
                        <p>
                          <strong>Extension:</strong>{' '}
                          {guide?.methodology || aiTechniqueText}
                        </p>
                      </>
                    )}

                    {ph.num === 4 && (
                      <>
                        <p>
                          <strong>Evaluation Protocol:</strong>{' '}
                          {guide?.evaluation || performanceMetricsText}
                        </p>
                        <p>
                          <strong>Validation Split:</strong> {guide?.validation}
                        </p>
                      </>
                    )}

                    {ph.num === 5 && (
                      <>
                        <p>
                          <strong>Final Review:</strong> Verify deliverables
                          against the 100-point {activePathway.badge} rubric and
                          document limitations ({guide?.ethics}).
                        </p>
                      </>
                    )}

                    <h3>Interactive Checklist</h3>
                    <ul className="checklist">
                      {implSteps
                        .filter((_, idx) => idx % 5 === ph.num - 1)
                        .map((step) => {
                          const origIdx = implSteps.indexOf(step);
                          const isChecked = doneSteps.includes(origIdx);
                          return (
                            <li key={origIdx}>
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
                                  onChange={() => toggleStep(origIdx)}
                                />
                                <span className="checklist-text">{step}</span>
                              </label>
                            </li>
                          );
                        })}
                    </ul>
                  </div>
                </details>
              ))}
            </section>
            ))}

          {activeTab === 'resources' &&
            (locked ? (
              <PaywallCard area="Datasets, Notebooks & Resources" />
            ) : (
            <>
              <section className="plain-card detail-section" id="dataset">
                <h2>Dataset Contract &amp; Starter Fixture</h2>
                <p>{guide?.dataset || dataPipelineText}</p>
                {practice && (
                  <dl className="spec-grid">
                    <div className="spec-item">
                      <dt>Records &amp; Format</dt>
                      <dd>
                        {practice.records.toLocaleString('en-US')} rows ·{' '}
                        {practice.kind} · {practice.format}
                      </dd>
                    </div>
                    <div className="spec-item">
                      <dt>Independent Unit</dt>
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
                      <dt>Target / Labels</dt>
                      <dd>{practice.output}</dd>
                    </div>
                  </dl>
                )}
              </section>

              <section className="plain-card detail-section" id="resources">
                <h2>Learning Resources</h2>
                <div className="resource-grid">
                  {hybrid.resources.map((group) => (
                    <div className="resource-group" key={group.category}>
                      <h3>{group.category}</h3>
                      <ul>
                        {group.items.map((item, idx) => (
                          <li key={idx}>
                            {item.href ? (
                              safeUrl(item.href) ? (
                                <a
                                  href={item.href}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  {item.title}
                                </a>
                              ) : (
                                <Link href={item.href}>{item.title}</Link>
                              )
                            ) : (
                              <strong>{item.title}</strong>
                            )}
                            <div className="muted" style={{ fontSize: '0.82rem' }}>
                              {item.detail}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            </>
            ))}

          {activeTab === 'methodology' &&
            (locked ? (
              <PaywallCard area="Methodology & Implementation" />
            ) : (
            <section className="plain-card detail-section" id="methodology">
              <h2>Methodology &amp; Implementation</h2>
              <div className="compare-grid">
                <div className="compare-card">
                  <h3>Baseline</h3>
                  <p>{guide?.baseline || 'Define a fair baseline.'}</p>
                </div>
                <div className="compare-card extension">
                  <h3>Candidate Extension</h3>
                  <p>{guide?.methodology || aiTechniqueText}</p>
                </div>
              </div>

              <div className="method-toggle" role="group" aria-label="Methodology explanation depth">
                <button
                  type="button"
                  aria-pressed={methodDepth === 'beginner'}
                  onClick={() => setMethodDepth('beginner')}
                >
                  Beginner Explanation
                </button>
                <button
                  type="button"
                  aria-pressed={methodDepth === 'advanced'}
                  onClick={() => setMethodDepth('advanced')}
                >
                  Advanced Implementation
                </button>
              </div>

              <div className="method-stage-list">
                {hybrid.methodologyStages.map((stage) => (
                  <div className="method-stage" key={stage.step}>
                    <div className="method-stage-head">
                      <span>0{stage.step}</span>
                      <strong>{stage.title}</strong>
                    </div>
                    <p>
                      {methodDepth === 'beginner'
                        ? stage.beginner
                        : stage.advanced}
                    </p>
                  </div>
                ))}
              </div>

              {codeSnippet && (
                <details className="guide-section" style={{ marginTop: 14 }}>
                  <summary>
                    Illustrative architecture excerpt (
                    {guide?.code_status || 'Unverified snippet'})
                  </summary>
                  <pre className="code-block" style={{ marginTop: 10 }}>
                    {codeSnippet}
                  </pre>
                </details>
              )}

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
            ))}

          {activeTab === 'evaluation' &&
            (locked ? (
              <PaywallCard area="Experiments & Evaluation" />
            ) : (
            <>
              <section className="plain-card detail-section" id="evaluation">
                <h2>Experiments &amp; Evaluation</h2>
                <p>{guide?.evaluation || performanceMetricsText}</p>
                <h3>Independent validation</h3>
                <p>{guide?.validation}</p>
                <div className="spec-grid">
                  <div className="spec-item">
                    <dt>Baseline &amp; Prediction Accuracy</dt>
                    <dd>
                      Compare held-out absolute and squared errors on identical
                      units.
                    </dd>
                  </div>
                  <div className="spec-item">
                    <dt>Physical / Domain Consistency</dt>
                    <dd>
                      Measure constraint/equation residuals alongside point
                      accuracy.
                    </dd>
                  </div>
                  <div className="spec-item">
                    <dt>Unseen Disturbances / Regimes</dt>
                    <dd>
                      Test unfamiliar regimes and report where the baseline
                      wins.
                    </dd>
                  </div>
                  <div className="spec-item">
                    <dt>Computational Performance</dt>
                    <dd>
                      Log runtime and memory usage at learning scale (
                      {hardwareTarget || 'CPU / notebook'}).
                    </dd>
                  </div>
                </div>
              </section>

              <section className="plain-card detail-section" id="visuals">
                <h2>Expected Results &amp; Illustrative Visualisations</h2>
                <IllustrativeResultsVisuals
                  discipline={discipline}
                  notebookFamily={guide?.notebook?.id || 'regression'}
                  outputLabel={practice?.output || 'Target'}
                />
              </section>
            </>
            ))}

          {activeTab === 'deliverables' &&
            (locked ? (
              <PaywallCard area="Final Deliverables" />
            ) : (
            <section className="plain-card detail-section" id="deliverables">
              <h2>Final Deliverables ({activePathway.badge})</h2>
              {tested && (
                <p className="verified-badge">
                  <Icon name="check" size={16} /> Starter tested on the supplied
                  data and on a CSV re-import.
                </p>
              )}
              <p className="muted">
                Check off deliverables as you prepare your submission. Persistent
                file-upload grading requires configured backend storage.
              </p>
              <ul className="checklist">
                {activePathway.deliverables.map((item, i) => {
                  const isChecked = doneDeliverables.includes(i);
                  return (
                    <li key={`${pathway}-${i}`}>
                      <label
                        className={
                          isChecked ? 'checklist-item checked' : 'checklist-item'
                        }
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleDeliverable(i)}
                        />
                        <span className="checklist-text">{item}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
              <h3>Ethics &amp; Limitations</h3>
              <p>{guide?.ethics}</p>
            </section>
            ))}

          {activeTab === 'mentor' &&
            (locked ? (
              <PaywallCard area="100-Point Rubric & Gemini Mentor" />
            ) : (
            <>
              <section className="plain-card detail-section" id="rubric">
                <h2>100-Point Assessment Rubric ({activePathway.badge})</h2>
                <p className="muted">
                  Self-score for <strong>{projectTitle}</strong>:{' '}
                  <strong>
                    {earnedPoints} / {totalPoints} pts
                  </strong>
                  .
                </p>
                <table className="rubric">
                  <thead>
                    <tr>
                      <th>Done</th>
                      <th>Criterion &amp; Performance Indicator</th>
                      <th>Points</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rubricItems.map((r, idx) => {
                      const isChecked = doneRubric.includes(idx);
                      return (
                        <tr key={`${pathway}-${idx}-${r.criterion}`}>
                          <td>
                            <input
                              type="checkbox"
                              aria-label={`Mark criterion ${idx + 1} complete`}
                              checked={isChecked}
                              onChange={() => toggleRubric(idx)}
                              style={{
                                width: 18,
                                height: 18,
                                accentColor: 'var(--portal-accent)',
                                cursor: 'pointer',
                              }}
                            />
                          </td>
                          <td>
                            <div>{r.criterion}</div>
                            <small className="muted">{r.indicator}</small>
                          </td>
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

              <section className="plain-card detail-section" id="support">
                <h2>FAQ &amp; Technical Troubleshooting</h2>
                <div className="faq">
                  {hybrid.faqs.map((f) => (
                    <details key={f.q}>
                      <summary>{f.q}</summary>
                      <p>{f.a}</p>
                    </details>
                  ))}
                  {hybrid.troubleshooting.map((t) => (
                    <details key={t.issue}>
                      <summary>Troubleshooting: {t.issue}</summary>
                      <p>{t.fix}</p>
                    </details>
                  ))}
                </div>
              </section>

              {mentorSlot}
            </>
            ))}
        </div>

        <aside className="detail-nav" style={{ display: 'grid', gap: 16 }}>
          <div className="plain-card" style={{ padding: 20 }}>
            <h3 style={{ marginBottom: 10 }}>Project at a glance</h3>
            <div className="glance-list">
              <div className="glance-row">
                <Icon name="folder" size={16} />
                <span className="glance-label">Project ID</span>
                <span className="glance-value">{projectId.toUpperCase()}</span>
              </div>
              <div className="glance-row">
                <Icon name="book" size={16} />
                <span className="glance-label">Discipline</span>
                <span className="glance-value">{disciplineName}</span>
              </div>
              <div className="glance-row">
                <Icon name="activity" size={16} />
                <span className="glance-label">Level</span>
                <span className="glance-value">{difficulty}</span>
              </div>
              <div className="glance-row">
                <Icon name="clock" size={16} />
                <span className="glance-label">Duration</span>
                <span className="glance-value">{duration}</span>
              </div>
              <div className="glance-row">
                <Icon name="settings" size={16} />
                <span className="glance-label">Format</span>
                <span className="glance-value">{formatLabel}</span>
              </div>
            </div>

            {locked ? (
              <Link
                className="button enroll-btn"
                href={'/pricing?project=' + encodeURIComponent(projectId)}
              >
                See Project Price &amp; Access
              </Link>
            ) : enrolled ? (
              <div className="enrolled-status-box">
                <div className="enrolled-status-pill">
                  <Icon name="check" size={15} />
                  <span>Already Enrolled</span>
                </div>
                <Link
                  className="button enrolled-portal-btn"
                  href={'/student?project=' + encodeURIComponent(projectId)}
                  aria-label="Go to Student Portal"
                >
                  Student Portal <Icon name="arrow" size={14} />
                </Link>
              </div>
            ) : isSignedIn ? (
              <>
                <button
                  type="button"
                  className="button enroll-btn"
                  disabled={enrolling}
                  onClick={() => void handleEnroll()}
                >
                  {enrolling ? 'Enrolling…' : 'Enroll in This Project'}
                </button>
                {enrollError && (
                  <p role="status" className="muted" style={{ fontSize: '0.76rem', color: '#b91c1c', marginTop: 6 }}>
                    {enrollError}
                  </p>
                )}
              </>
            ) : (
              <Link
                className="button enroll-btn"
                href={'/login?next=' + encodeURIComponent('/projects/' + projectId)}
              >
                Enroll in This Project
              </Link>
            )}

            <div className="progress-card-head" style={{ marginTop: 16 }}>
              <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                Project Progress
              </span>
              <strong>{progressPct}%</strong>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${progressPct}%` }} />
            </div>
            <p className="muted" style={{ fontSize: '0.78rem', marginTop: 8 }}>
              {completedChecklist === 0
                ? 'Start the project to track your progress.'
                : `${completedChecklist} of ${totalChecklist} items completed (${earnedPoints}/${totalPoints} rubric pts).`}
            </p>

            <div className="sidebar-actions">
              {enrolled && (
                <Link
                  className="button notebook-btn small"
                  href={'/research-lab/' + encodeURIComponent(projectId)}
                >
                  Open Research Lab <Icon name="arrow" size={14} />
                </Link>
              )}
              {hasNotebook && (
                <a
                  className="button notebook-btn small"
                  href={
                    '/projects/' + encodeURIComponent(projectId) + '/notebook'
                  }
                  download
                >
                  Download Notebook
                </a>
              )}
              <Link
                className="button secondary small"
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
                  Reset Progress
                </button>
              )}
            </div>
          </div>

          <div className="plain-card" style={{ padding: 20 }}>
            <h3 style={{ marginBottom: 8 }}>What you will learn</h3>
            <ul className="learn-check-list">
              {learnPoints.map((pt, idx) => (
                <li key={idx}>
                  <span className="learn-check-dot" aria-hidden="true">
                    <Icon name="check" size={12} />
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="plain-card" style={{ padding: 20 }}>
            <h3 style={{ marginBottom: 8 }}>Final Deliverables</h3>
            <div className="deliverable-mini-list">
              {activePathway.deliverables.slice(0, 3).map((del, idx) => (
                <div className="deliverable-mini-item" key={idx}>
                  <span className="deliverable-mini-icon" aria-hidden="true">
                    <Icon
                      name={idx === 0 ? 'code' : idx === 1 ? 'chart' : 'book'}
                      size={16}
                    />
                  </span>
                  <div>
                    <strong>{del}</strong>
                    <span>{activePathway.badge}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
