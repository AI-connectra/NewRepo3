'use client';
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Threshold from './threshold';
import { normalizeState, type Block, initial, cells, type State } from '@/lib/lab';
import { GoogleAccess } from '@/components/google-access';
import Link from 'next/link';
import Script from 'next/script';
import { Check, ChevronDown, ChevronRight } from 'lucide-react';
import Markdown from 'react-markdown';
import gfm from 'remark-gfm';
import math from 'remark-math';
import katex from 'rehype-katex';
import { ProjectMentor } from '@/components/project-mentor';
import { lesson as fallbackLesson, viva } from '@/lib/lab-learn';
import { manuscript, exportWork, download } from '@/lib/lab-export';
import { drive, clientId } from '@/lib/lab-drive';
import type { Guide } from '@/lib/guide';
import type { Practice } from '@/lib/practice';
import {
  FINAL_SUBMISSION_CHECKS,
  OUTLINE_GROUPS,
  PLAN_TEMPLATE_ROWS,
  adaptActivityExample,
  adaptOverviewExample,
  buildProjectVivaQuestions,
  getActivity,
  getAdjacentSelections,
  getGroupActivities,
  getMethodAdaptationNotice,
  getOverview,
  getOverviewByGroup,
  getSelectionTitle,
  isSameSelection,
  selectionKey,
  selectionToSlug,
  slugToSelection,
  type LabSelection,
} from '@/lib/lab-curriculum';

function splitActivityCode(itemId: string): { code: string; label: string } {
  const m = itemId.match(/^(\d+(?:\.\d+)*)\s+(.+)$/);
  if (m) return { code: m[1], label: m[2] };
  return { code: '', label: itemId };
}

type Submission = {
  section: string;
  createdAt: string;
  feedback: string | null;
  approved: boolean;
  id: string;
};

type LabTab = 'Write' | 'Notebook' | 'Sources' | 'Mentor' | 'Review' | 'Export';

function Preview({ text }: { text: string }) {
  return (
    <Markdown
      skipHtml
      disallowedElements={['img']}
      remarkPlugins={[gfm, math]}
      rehypePlugins={[katex]}
    >
      {text}
    </Markdown>
  );
}

async function request(project: string, action: string, data: object = {}) {
  const r = await fetch('/api/lab', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ project, action, ...data }),
  });
  const result = await r.json();
  if (!r.ok) throw Error(result.error || 'Request failed');
  return result;
}

export default function Workspace({
  project,
  title,
  guide: g,
  practice: p,
}: {
  project: string;
  title: string;
  guide?: Guide;
  practice?: Practice;
}) {
  const [lessons, teach] = useState<{ section: string; blocks: Block[] }[]>([]);
  const [w, set] = useState<State>(initial);
  const [loaded, setLoaded] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState<string>(JSON.stringify(initial));
  const rev = useRef(0);
  const stateRef = useRef<State>(w);
  stateRef.current = w;
  const savedSnapshotRef = useRef<string>(savedSnapshot);
  savedSnapshotRef.current = savedSnapshot;
  const inFlightRef = useRef(false);
  const queuedSaveRef = useRef(false);

  const [selection, setSelection] = useState<LabSelection>({
    kind: 'overview',
    id: 'plan',
  });
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    'Research plan': true,
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);

  const [problem, error] = useState('');
  const [busy, wait] = useState(false);
  const [saving, mark] = useState(false);
  const [failure, fail] = useState('');
  const [tab, view] = useState<LabTab>('Write');
  const [cell, choose] = useState(0);
  const [refInput, cite] = useState('');
  const [reviews, updateReviews] = useState<Submission[]>([]);

  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const demo = project === 'churn-lab';

  const activeActivityId =
    selection.kind === 'activity' ? selection.id : w.section;
  const s = activeActivityId;
  const draft = w.drafts[s] || '';
  const entries = useMemo(() => cells(w.notebook), [w.notebook]);
  const activeCell = entries[cell];
  const currentJson = JSON.stringify(w);
  const dirty = loaded && currentJson !== savedSnapshot;

  function patch(changes: Partial<State>) {
    set((prev) => ({ ...prev, ...changes }));
  }

  function writeDraft(sectionId: string, value: string) {
    set((prev) => ({
      ...prev,
      drafts: { ...prev.drafts, [sectionId]: value },
    }));
  }

  function updatePlanRow(rowKey: string, value: string) {
    set((prev) => {
      const currentPlan = prev.plan || {
        rows: {},
        timeline: '',
        includeInExport: false,
      };
      return {
        ...prev,
        plan: {
          ...currentPlan,
          rows: { ...currentPlan.rows, [rowKey]: value },
        },
      };
    });
  }

  function updatePlanField(changes: { timeline?: string; includeInExport?: boolean }) {
    set((prev) => {
      const currentPlan = prev.plan || {
        rows: {},
        timeline: '',
        includeInExport: false,
      };
      return {
        ...prev,
        plan: { ...currentPlan, ...changes },
      };
    });
  }

  function syncUrlWithSelection(nextSel: LabSelection, replace = false) {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('lesson', selectionToSlug(nextSel));
    const method = replace ? 'replaceState' : 'pushState';
    window.history[method]({ lesson: selectionToSlug(nextSel) }, '', url.toString());
  }

  const select = useCallback(
    (
      nextSel: LabSelection,
      opts?: { skipHistory?: boolean; replaceHistory?: boolean; keepTab?: boolean },
    ) => {
      setSelection(nextSel);
      if (!opts?.keepTab) view('Write');
      setDrawerOpen(false);
      error('');

      if (nextSel.kind === 'overview') {
        const ov = getOverview(nextSel.id);
        if (ov) {
          setExpanded((prev) => ({ ...prev, [ov.groupKey]: true }));
        }
      } else {
        const act = getActivity(nextSel.id);
        if (act) {
          setExpanded((prev) => ({ ...prev, [act.groupKey]: true }));
        }
        set((prev) =>
          prev.section === nextSel.id ? prev : { ...prev, section: nextSel.id },
        );
      }

      if (!opts?.skipHistory) {
        syncUrlWithSelection(nextSel, Boolean(opts?.replaceHistory));
      }

      requestAnimationFrame(() => {
        headingRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
    },
    [],
  );

  // Initial load from DB + resolve deep link or first-use overview vs returning activity
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const hasNotebookReturn = params.has('notebook');
    if (hasNotebookReturn) view('Notebook');
    const deepLinked = slugToSelection(params.get('lesson'));

    let alive = true;
    request(project, 'open')
      .then((row) => {
        if (!alive) return;
        const normalized = normalizeState(row.state);
        const json = JSON.stringify(normalized);
        teach(row.lessons || []);
        rev.current = row.revision;
        set(normalized);
        setSavedSnapshot(json);
        savedSnapshotRef.current = json;
        setLoaded(true);
        updateReviews(row.submissions || []);

        const hasSavedWork =
          Object.values(normalized.drafts).some((t) => Boolean(t.trim())) ||
          normalized.done.length > 0 ||
          Boolean(normalized.notebook) ||
          normalized.refs.length > 0 ||
          Boolean(normalized.plan?.timeline?.trim()) ||
          Object.values(normalized.plan?.rows || {}).some((t) => Boolean(t.trim()));

        let initialSelection: LabSelection;
        if (deepLinked) {
          initialSelection = deepLinked;
        } else if (hasNotebookReturn) {
          initialSelection = hasSavedWork
            ? { kind: 'activity', id: normalized.section }
            : { kind: 'overview', id: 'plan' };
        } else if (hasSavedWork) {
          initialSelection = { kind: 'activity', id: normalized.section };
        } else {
          initialSelection = { kind: 'overview', id: 'plan' };
        }

        select(initialSelection, {
          replaceHistory: true,
          keepTab: hasNotebookReturn,
        });
      })
      .catch((e) => {
        if (alive) fail(e instanceof Error ? e.message : 'Unable to open workspace');
      });

    return () => {
      alive = false;
    };
  }, [project, select]);

  // Browser Back / Forward support without document reloads
  useEffect(() => {
    function onPopState() {
      const slug = new URLSearchParams(window.location.search).get('lesson');
      const target = slugToSelection(slug) || { kind: 'overview', id: 'plan' as const };
      select(target, { skipHistory: true });
    }
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [select]);

  // Serialized, conflict-safe autosave that never overwrites newer local edits
  const flushSave = useCallback(() => {
    if (!loaded || failure) return;
    const targetState = stateRef.current;
    const targetJson = JSON.stringify(targetState);
    if (targetJson === savedSnapshotRef.current) return;

    if (inFlightRef.current) {
      queuedSaveRef.current = true;
      return;
    }

    inFlightRef.current = true;
    queuedSaveRef.current = false;
    mark(true);

    request(project, 'save', { state: targetState, revision: rev.current })
      .then((result) => {
        rev.current = result.revision;
        savedSnapshotRef.current = targetJson;
        setSavedSnapshot(targetJson);
      })
      .catch((e) => {
        fail(e instanceof Error ? e.message : 'Save conflict');
      })
      .finally(() => {
        inFlightRef.current = false;
        mark(false);
        const latestJson = JSON.stringify(stateRef.current);
        if (queuedSaveRef.current || latestJson !== savedSnapshotRef.current) {
          queuedSaveRef.current = false;
          setTimeout(() => flushSave(), 60);
        }
      });
  }, [loaded, failure, project]);

  useEffect(() => {
    if (!loaded || !dirty || failure) return;
    const timer = setTimeout(() => flushSave(), 550);
    return () => clearTimeout(timer);
  }, [loaded, dirty, failure, currentJson, flushSave]);

  useEffect(() => {
    if (!dirty || !loaded) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, loaded]);

  async function run(fn: () => Promise<void>) {
    error('');
    wait(true);
    try {
      await fn();
    } catch (e) {
      error(e instanceof Error ? e.message : 'Unable to finish');
    } finally {
      wait(false);
    }
  }

  async function cloud(action: 'create' | 'sync') {
    const r = await fetch('/api/lab/drive', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project, action, revision: rev.current }),
    });
    const result = await r.json();
    if (!r.ok) throw Error(result.error || 'Google Drive unavailable.');
    if (action === 'create') patch({ driveId: result.driveId });
    else load(result.notebook, 'Student Drive sync', w.driveId);
  }

  function load(raw: string, source: string, driveId = '') {
    const data = cells(raw);
    if (!data.length || new Blob([JSON.stringify(raw)]).size > 2700000)
      throw Error(
        'Use a nonempty notebook under 2.7 MB including JSON escaping.',
      );
    if (
      w.notebook &&
      !confirm(
        'Replace your saved notebook? Download the current copy first if needed.',
      )
    )
      return;
    choose(
      Math.max(
        0,
        data.findIndex((c) => c.code),
      ),
    );
    patch({
      notebook: raw,
      source,
      driveId,
      history: [
        new Date().toISOString() +
        ' · ' +
        source +
        ' · ' +
        data.filter((c) => c.output || c.images.length).length +
        ' cells with output',
        ...w.history,
      ].slice(0, 30),
    });
  }

  function insertIntoDraft(textToInsert: string) {
    const targetSection = activeActivityId;
    set((prev) => ({
      ...prev,
      section: targetSection,
      drafts: {
        ...prev.drafts,
        [targetSection]:
          (prev.drafts[targetSection] || '') + '\n\n' + textToInsert + '\n',
      },
    }));
    if (selection.kind !== 'activity') {
      select({ kind: 'activity', id: targetSection });
    } else {
      view('Write');
    }
  }

  function addRef(value: string) {
    if (value.trim() && !w.refs.includes(value.trim()))
      patch({ refs: [...w.refs, value.trim()] });
    cite('');
  }

  function toggleGroup(groupKey: string) {
    setExpanded((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }));
  }

  if (!loaded) {
    return (
      <main className="wrap lab">
        {failure ? (
          <p role="alert">
            {failure} <button onClick={() => location.reload()}>Retry</button>
          </p>
        ) : (
          'Opening your private workspace…'
        )}
      </main>
    );
  }

  const selKey = selectionKey(selection);
  const activeOverview =
    selection.kind === 'overview' ? getOverview(selection.id) : undefined;
  const activeActivity =
    selection.kind === 'activity' ? getActivity(selection.id) : undefined;
  const activeGroupKey = activeOverview?.groupKey || activeActivity?.groupKey || 'Research plan';
  const parentOverview = getOverviewByGroup(activeGroupKey);
  const { prev: prevSel, next: nextSel } = getAdjacentSelections(selection);

  const sectionTitle = activeOverview ? activeOverview.title : s;
  const currentInstructorBlocks =
    selection.kind === 'activity'
      ? lessons.find((l) => l.section === s)?.blocks || []
      : [];

  const mentorContext = [
    `Project: ${title}`,
    `Chapter: ${parentOverview?.title || activeGroupKey}`,
    `Section: ${sectionTitle}`,
    activeOverview
      ? `Overview guidance: ${activeOverview.guidingQuestion} ${activeOverview.explanation}`
      : activeActivity
        ? `Concept: ${activeActivity.concept}\nWriting activity: ${activeActivity.writingActivity}`
        : '',
    currentInstructorBlocks.map((b) => b.body).join(' ').slice(0, 500),
    selection.kind === 'activity' ? draft.slice(0, 3000) : '',
    activeCell?.text.slice(0, 1500),
    w.source,
    activeCell?.output.slice(0, 1500),
  ]
    .filter(Boolean)
    .join('\n')
    .slice(0, 8000);

  const currentReviews =
    selection.kind === 'activity'
      ? reviews.filter((r) => r.section === s)
      : reviews;

  const totalCompleted = w.done.length;
  const totalActivities = 125;
  const progressPct = Math.round((totalCompleted / totalActivities) * 100);

  const verifiedReferences = (g?.references || []).filter((r) =>
    /^https:\/\//.test(r.url),
  );

  return (
    <main className="wrap lab lab-workspace">
      <div className="labhide">
        <div className="lab-shell-bar">
          <a className="lab-back-link" href="/research-lab">
            ← Research Lab
          </a>
          <div className="lab-shell-status">
            <button
              type="button"
              className="lab-brief-toggle-btn"
              aria-expanded={briefOpen}
              aria-controls="lab-project-brief-drawer"
              onClick={() => setBriefOpen((v) => !v)}
            >
              <span>Project brief &amp; dataset contract</span>
              <ChevronDown
                size={14}
                className="lab-brief-chevron"
                aria-hidden="true"
              />
            </button>
            <span
              className="lab-status-pill"
              data-state={failure ? 'error' : saving || dirty ? 'saving' : 'saved'}
              role="status"
            >
              {failure
                ? 'Unsaved changes'
                : saving || dirty
                  ? 'Saving…'
                  : 'Saved · revision ' + rev.current}
            </span>
            {busy && <span className="lab-busy-note">Working…</span>}
            <button
              type="button"
              className="lab-mobile-drawer-btn"
              aria-expanded={drawerOpen}
              aria-controls="lab-sidebar-nav"
              onClick={() => setDrawerOpen((v) => !v)}
            >
              {drawerOpen ? 'Close outline' : 'Chapters & activities'}
            </button>
          </div>
        </div>

        <h1 className="lab-project-title">{title}</h1>

        {briefOpen && (
          <section
            id="lab-project-brief-drawer"
            className="plain-card lab-brief-drawer"
            aria-label="Project brief and dataset contract"
          >
            <div className="lab-brief-drawer-head">
              <strong>Project brief &amp; dataset contract</strong>
              <button
                type="button"
                className="lab-brief-hide-btn"
                onClick={() => setBriefOpen(false)}
              >
                Hide ▴
              </button>
            </div>
            <div className="lab-brief-grid">
              {g?.research_question && (
                <div>
                  <span className="lab-brief-label">Research question</span>
                  <p>{g.research_question}</p>
                </div>
              )}
              {p && (
                <div>
                  <span className="lab-brief-label">Inputs</span>
                  <p>{p.inputs.join(', ')}</p>
                </div>
              )}
              {g?.baseline && (
                <div>
                  <span className="lab-brief-label">Baseline &amp; evaluation</span>
                  <p>
                    {g.baseline} — {g.validation} {g.evaluation}
                  </p>
                </div>
              )}
              {p && (
                <div>
                  <span className="lab-brief-label">Dataset</span>
                  <p>
                    {p.records} records · {p.format} · {p.license}
                  </p>
                </div>
              )}
              {p && (
                <div>
                  <span className="lab-brief-label">Outcome &amp; independent unit</span>
                  <p>
                    {p.output} · {p.group}
                  </p>
                </div>
              )}
              {g?.rubric && g.rubric.length > 0 && (
                <div>
                  <span className="lab-brief-label">Rubric points</span>
                  <p>
                    {g.rubric.reduce((sum, r) => sum + r.points, 0)} pts ·{' '}
                    {g.rubric.map((r) => `${r.criterion} (${r.points})`).join(', ')}
                  </p>
                </div>
              )}
            </div>
            {(p?.scope || g?.methodology || !demo) && (
              <div className="lab-brief-drawer-foot">
                <p className="muted">
                  {[p?.scope, g?.methodology].filter(Boolean).join(' ')}
                </p>
                {!demo && (
                  <Link href={'/projects/' + project} target="_blank">
                    Full project guide ↗
                  </Link>
                )}
              </div>
            )}
          </section>
        )}

        {failure && (
          <p role="alert">
            {failure}{' '}
            <button onClick={() => { fail(''); flushSave(); }}>
              Retry save
            </button>{' '}
            <button onClick={() => download('backup.json', JSON.stringify(w))}>
              Back up work
            </button>
          </p>
        )}
        {problem && <p role="alert">{problem}</p>}

        <div className="labgrid">
          <aside
            id="lab-sidebar-nav"
            aria-label="Research Lab chapters and activities"
            className={drawerOpen ? 'plain-card lab-sidebar open' : 'plain-card lab-sidebar'}
          >
            <div className="lab-progress-head">
              <div className="lab-progress-meta">
                <strong>
                  {totalCompleted} of {totalActivities} completed ({progressPct}%)
                </strong>
              </div>
              <div
                className="lab-progress-track"
                role="progressbar"
                aria-label="Curriculum completion"
                aria-valuemin={0}
                aria-valuemax={totalActivities}
                aria-valuenow={totalCompleted}
              >
                <div
                  className="lab-progress-fill"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <nav className="lab-nav-tree" aria-label="Chapters and sections">
              {OUTLINE_GROUPS.map(([groupKey, groupItems]) => {
                const ov = getOverviewByGroup(groupKey);
                if (!ov) return null;
                const isExpanded = Boolean(expanded[groupKey]);
                const isOverviewSelected =
                  selection.kind === 'overview' && selection.id === ov.id;
                const containsActiveActivity =
                  selection.kind === 'activity' && groupItems.includes(selection.id);
                const doneInGroup = groupItems.filter((id) => w.done.includes(id)).length;
                const isGroupComplete = doneInGroup === groupItems.length;
                const panelId = `lab-group-panel-${ov.id}`;

                return (
                  <div
                    key={groupKey}
                    className="lab-group"
                    data-has-active={
                      containsActiveActivity || isOverviewSelected ? 'true' : undefined
                    }
                  >
                    <div
                      className="lab-group-head"
                      data-current={isOverviewSelected ? 'true' : undefined}
                    >
                      <button
                        type="button"
                        className="lab-chevron-btn"
                        aria-expanded={isExpanded}
                        aria-controls={panelId}
                        aria-label={`Toggle ${ov.title} activities`}
                        onClick={() => toggleGroup(groupKey)}
                      >
                        <ChevronRight
                          size={14}
                          className="lab-chevron-icon"
                          aria-hidden="true"
                        />
                      </button>
                      <button
                        type="button"
                        className="lab-group-btn"
                        aria-current={isOverviewSelected ? 'page' : undefined}
                        onClick={() => select({ kind: 'overview', id: ov.id })}
                      >
                        <span className="lab-group-title">
                          {ov.title}{' '}
                          <span
                            className="lab-group-count"
                            data-complete={isGroupComplete ? 'true' : undefined}
                          >
                            ({doneInGroup}/{groupItems.length})
                          </span>
                        </span>
                      </button>
                    </div>

                    {isExpanded && (
                      <div id={panelId} className="lab-group-list">
                        {groupItems.map((itemId) => {
                          const isItemSelected =
                            selection.kind === 'activity' && selection.id === itemId;
                          const isDone = w.done.includes(itemId);
                          const { code, label: itemLabel } = splitActivityCode(itemId);
                          return (
                            <button
                              key={itemId}
                              type="button"
                              className="lab-leaf-btn"
                              aria-current={isItemSelected ? 'page' : undefined}
                              data-done={isDone ? 'true' : undefined}
                              onClick={() => select({ kind: 'activity', id: itemId })}
                            >
                              <span className="lab-leaf-text">
                                {code && (
                                  <span className="lab-leaf-code">{code}</span>
                                )}
                                <span>{itemLabel}</span>
                              </span>
                              {isDone && (
                                <span
                                  className="lab-leaf-mark"
                                  data-done="true"
                                  aria-hidden="true"
                                >
                                  <Check size={12} strokeWidth={2.75} />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </aside>

          <article className="plain-card lab-main-card">
            <div className="lab-topbar">
              <nav className="lab-breadcrumb" aria-label="Current chapter and activity">
                {selection.kind === 'activity' && parentOverview && (
                  <>
                    <a
                      href={`?lesson=${selectionToSlug({ kind: 'overview', id: parentOverview.id })}`}
                      className="lab-crumb-link"
                      onClick={(e) => {
                        e.preventDefault();
                        select({ kind: 'overview', id: parentOverview.id });
                      }}
                    >
                      {parentOverview.title}
                    </a>
                    <span className="lab-crumb-sep" aria-hidden="true">/</span>
                  </>
                )}
                <h2 ref={headingRef} tabIndex={-1} className="lab-crumb-heading">
                  <a
                    href={`?lesson=${selectionToSlug(selection)}`}
                    className="lab-crumb-current-link"
                    onClick={(e) => {
                      e.preventDefault();
                      select(selection);
                    }}
                  >
                    {sectionTitle}
                  </a>
                </h2>
              </nav>

              <div className="lab-pager" aria-label="Section navigation">
                {selection.kind === 'activity' && w.done.includes(s) && (
                  <span className="lab-status-pill" data-state="saved">
                    Completed
                  </span>
                )}
                <button
                  type="button"
                  className="lab-pager-btn"
                  disabled={!prevSel}
                  title={prevSel ? `Previous: ${getSelectionTitle(prevSel)}` : undefined}
                  onClick={() => prevSel && select(prevSel)}
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  className="lab-pager-btn"
                  disabled={!nextSel}
                  title={nextSel ? `Next: ${getSelectionTitle(nextSel)}` : undefined}
                  onClick={() => nextSel && select(nextSel)}
                >
                  Next →
                </button>
              </div>
            </div>

            <div className="lab-tabs" role="tablist" aria-label="Workspace modes">
              {(
                ['Write', 'Notebook', 'Sources', 'Mentor', 'Review', 'Export'] as LabTab[]
              ).map((k) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  className="lab-tab-btn"
                  aria-selected={tab === k}
                  aria-pressed={tab === k}
                  onClick={() => view(k)}
                >
                  {k}
                </button>
              ))}
            </div>

            {/* WRITE TAB: OVERVIEW OR ACTIVITY */}
            {tab === 'Write' && activeOverview && (
              <div key={selKey} className="lab-overview-panel">
                <div className="lesson lab-guiding-box">
                  <strong>Guiding question</strong>
                  <p>{activeOverview.guidingQuestion}</p>
                  <p>{activeOverview.explanation}</p>
                </div>

                {(() => {
                  const groupItems = getGroupActivities(activeOverview.groupKey);
                  const doneCount = groupItems.filter((id) => w.done.includes(id)).length;
                  const firstIncomplete = groupItems.find((id) => !w.done.includes(id));
                  return (
                    <section className="lab-group-progress-box">
                      <div className="lab-progress-meta">
                        <strong>
                          Chapter progress: {doneCount} of {groupItems.length} activities completed
                        </strong>
                        {firstIncomplete ? (
                          <button
                            type="button"
                            className="button primary small"
                            onClick={() => select({ kind: 'activity', id: firstIncomplete })}
                          >
                            {doneCount === 0 ? `Start: ${firstIncomplete}` : `Continue: ${firstIncomplete}`} →
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="button primary small"
                            onClick={() => view('Export')}
                          >
                            All complete — Review &amp; Export →
                          </button>
                        )}
                      </div>
                      <div className="lab-progress-track">
                        <div
                          className="lab-progress-fill"
                          style={{
                            width: `${groupItems.length ? Math.round((doneCount / groupItems.length) * 100) : 0}%`,
                          }}
                        />
                      </div>
                    </section>
                  );
                })()}

                <section className="lab-editorial-section">
                  <h3>Work through these steps</h3>
                  <ol className="lab-steps-list">
                    {activeOverview.steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </section>

                {(() => {
                  const adapted = adaptOverviewExample({
                    overview: activeOverview,
                    isDemo: demo,
                    title,
                    guide: g,
                    practice: p,
                  });
                  return (
                    <section className="lab-callout lab-callout-example">
                      <h3>{adapted.label}</h3>
                      <blockquote>{adapted.passage}</blockquote>
                      <p className="muted">{adapted.explanation}</p>
                    </section>
                  );
                })()}

                {activeOverview.id === 'chapter-5' &&
                  demo &&
                  activeOverview.referenceRun && (
                    <section className="lab-editorial-section">
                      <h3>Reference run · synthetic data only</h3>
                      <p className="muted">{activeOverview.referenceRun.sourceNote}</p>
                      <div className="lab-table-scroll">
                        <table>
                          <thead>
                            <tr>
                              {activeOverview.referenceRun.headers.map((h) => (
                                <th key={h}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {activeOverview.referenceRun.rows.map((r, ri) => (
                              <tr key={ri}>
                                {r.map((cellVal, ci) => (
                                  <td key={ci}>{cellVal}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <small>{activeOverview.referenceRun.caption}</small>
                    </section>
                  )}

                {activeOverview.id === 'chapter-5' && !demo && (
                  <section className="lab-editorial-section">
                    <h3>Your project evaluation benchmark</h3>
                    <p>
                      Record results strictly from your executed run for <strong>{title}</strong>{' '}
                      ({g?.evaluation || 'prespecified held-out metrics'}). Never attribute reference
                      demonstration numbers to your run.
                    </p>
                  </section>
                )}

                {activeOverview.id === 'plan' && (
                  <section className="lab-panel-block lab-plan-worksheet">
                    <h3>Editable Research Plan Worksheet</h3>
                    <p className="muted">
                      Saved privately to your workspace. Planning notes stay excluded from thesis
                      exports unless you opt in below.
                    </p>
                    <div className="lab-plan-grid">
                      {PLAN_TEMPLATE_ROWS.map((row) => (
                        <label key={row.key} className="lab-plan-field">
                          <span>{row.label}</span>
                          <input
                            type="text"
                            maxLength={400}
                            value={w.plan?.rows?.[row.key] || ''}
                            placeholder={`Enter your working answer for ${row.label.toLowerCase()}…`}
                            onChange={(e) => updatePlanRow(row.key, e.target.value)}
                          />
                        </label>
                      ))}
                    </div>
                    <label className="lab-plan-field" style={{ marginTop: 10 }}>
                      <span>Timeline &amp; milestone notes (reading, analysis, revision dates)</span>
                      <textarea
                        rows={3}
                        maxLength={2000}
                        value={w.plan?.timeline || ''}
                        placeholder="e.g. Week 1–2 Literature matrix · Week 3–4 Baseline & split checks · Week 5 Error analysis"
                        onChange={(e) => updatePlanField({ timeline: e.target.value })}
                      />
                    </label>
                    <label className="lab-checkbox-row">
                      <input
                        type="checkbox"
                        checked={Boolean(w.plan?.includeInExport)}
                        onChange={(e) =>
                          updatePlanField({ includeInExport: e.target.checked })
                        }
                      />
                      <span>Include planning worksheet in exported thesis / manuscript</span>
                    </label>
                  </section>
                )}

                {activeOverview.id === 'publication' && (
                  <section className="lab-editorial-section">
                    <h3>Final submission check</h3>
                    <ul className="lab-check-summary">
                      {FINAL_SUBMISSION_CHECKS.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </section>
                )}

                <div className="lab-two-col lab-editorial-section">
                  <div>
                    <h3>Expected deliverable</h3>
                    <p>{activeOverview.expectedDeliverable}</p>
                  </div>
                  <div>
                    <h3>Final check before moving on</h3>
                    <p>{activeOverview.finalCheck}</p>
                  </div>
                </div>

                <section className="lab-editorial-section">
                  <h3>Activities in {activeOverview.title}</h3>
                  <div className="lab-activity-cards">
                    {getGroupActivities(activeOverview.groupKey).map((actId) => {
                      const act = getActivity(actId);
                      const isDone = w.done.includes(actId);
                      const words = (w.drafts[actId] || '')
                        .trim()
                        .split(/\s+/)
                        .filter(Boolean).length;
                      return (
                        <button
                          key={actId}
                          type="button"
                          className="lab-activity-card"
                          onClick={() => select({ kind: 'activity', id: actId })}
                        >
                          <div className="lab-activity-card-head">
                            <strong>
                              {isDone ? '✓ ' : ''}
                              {actId}
                            </strong>
                            <small>{words > 0 ? `${words} words` : isDone ? 'Complete' : 'Not started'}</small>
                          </div>
                          {act && <p>{act.concept}</p>}
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {tab === 'Write' && activeActivity && (
              <div key={selKey} className="lab-activity-panel">
                {(() => {
                  const methodNotice = getMethodAdaptationNotice(activeActivity.id, g);
                  return methodNotice ? (
                    <div className="lesson lab-method-notice" role="note">
                      <strong>Methodology adaptation note</strong>
                      <p>{methodNotice}</p>
                    </div>
                  ) : null;
                })()}

                <section className="lab-editorial-section">
                  <h3>Concept &amp; why it matters</h3>
                  <p>{activeActivity.concept || fallbackLesson(activeActivity.id)}</p>
                </section>

                <section className="lab-editorial-section">
                  <h3>Writing activity</h3>
                  <div className="lab-activity-prompt">
                    {activeActivity.writingActivity}
                  </div>
                </section>

                <section className="lab-editor-card">
                  <div className="lab-editor-head">
                    <h3>Your draft</h3>
                    <div className="lab-editor-toolbar">
                      <button type="button" onClick={() => insertIntoDraft('### Subheading')}>
                        Heading
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          insertIntoDraft('| Method | Metric |\n| --- | --- |\n|  |  |')
                        }
                      >
                        Table
                      </button>
                      <button type="button" onClick={() => insertIntoDraft('$$\ny = f(x)\n$$')}>
                        Equation
                      </button>
                      <button type="button" onClick={() => view('Notebook')}>
                        Add result
                      </button>
                      <button type="button" onClick={() => view('Sources')}>
                        Cite source
                      </button>
                    </div>
                  </div>
                  <textarea
                    key={`textarea-${s}`}
                    rows={9}
                    className="lab-editor-textarea"
                    aria-label="Section draft"
                    value={draft}
                    onChange={(e) => writeDraft(s, e.target.value)}
                    placeholder="Write in your own words. Use Markdown for formatting and $…$ for math."
                  />
                  <div className="lab-editor-foot">
                    <small>
                      {draft.trim().split(/\s+/).filter(Boolean).length} words · Private until
                      submitted for review
                    </small>
                    <label className="lab-done-toggle">
                      <input
                        type="checkbox"
                        checked={w.done.includes(s)}
                        onChange={(e) =>
                          patch({
                            done: e.target.checked
                              ? Array.from(new Set([...w.done, s]))
                              : w.done.filter((k) => k !== s),
                          })
                        }
                      />
                      <span>Mark activity complete</span>
                    </label>
                  </div>
                </section>

                <div className="lab-editor-extras">
                  <details key={`preview-${s}`} className="lab-brief-details">
                    <summary>Formatted preview</summary>
                    <Preview text={draft} />
                  </details>
                  <details key={`versions-${s}`} className="lab-brief-details">
                    <summary>Draft versions</summary>
                    <div className="actions">
                      <button
                        type="button"
                        disabled={!draft}
                        onClick={() =>
                          patch({
                            versions: [
                              {
                                section: s,
                                text: draft,
                                date: new Date().toISOString(),
                              },
                              ...w.versions,
                            ].slice(0, 20),
                          })
                        }
                      >
                        Save snapshot
                      </button>
                      <small>Last 20 snapshots across sections</small>
                    </div>
                    {w.versions.map(
                      (v, i) =>
                        v.section === s && (
                          <div key={i}>
                            <pre>{v.text}</pre>
                            <button type="button" onClick={() => writeDraft(s, v.text)}>
                              Restore {v.date}
                            </button>
                          </div>
                        ),
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        confirm('Clear all manual snapshots?') &&
                        patch({ versions: [] })
                      }
                    >
                      Clear snapshots
                    </button>
                  </details>
                </div>

                {(() => {
                  const adapted = adaptActivityExample({
                    activity: activeActivity,
                    isDemo: demo,
                    title,
                    guide: g,
                    practice: p,
                  });
                  return (
                    <section className="lab-callout lab-callout-example">
                      <h3>{adapted.label}</h3>
                      <blockquote>{adapted.example}</blockquote>
                      <ul className="lab-sentence-explain">
                        {adapted.sentenceBreakdown.map((note, idx) => (
                          <li key={idx}>{note}</li>
                        ))}
                      </ul>
                    </section>
                  );
                })()}

                {activeActivity.extras.map((ex) => (
                  <section key={ex.title} className="lab-editorial-section">
                    <h3>{ex.title}</h3>
                    <Preview text={ex.content} />
                  </section>
                ))}

                <section className="lab-callout lab-callout-check">
                  <h3>Check your work</h3>
                  <p>{activeActivity.checkYourWork}</p>
                </section>

                <section className="lab-editorial-section">
                  <h3>Verified project sources</h3>
                  {verifiedReferences.length > 0 ? (
                    <ul>
                      {verifiedReferences.map((r) => (
                        <li key={r.url}>
                          <a href={r.url} target="_blank" rel="noreferrer">
                            {r.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="muted">
                      No pre-verified bibliographic source is attached to this project. Search
                      peer-reviewed databases using keywords such as{' '}
                      <code>{title}</code> + <code>{g?.method || 'validation'}</code> and verify
                      author, year, venue, DOI/URL, and dataset split before citing.
                    </p>
                  )}
                </section>

                {currentInstructorBlocks.length > 0 && (
                  <section className="lab-instructor-box">
                    <span className="eyebrow">Instructor-published lesson material</span>
                    {currentInstructorBlocks.map((b, i) => (
                      <div key={i} className="lesson">
                        <strong>{b.kind}</strong>
                        {b.kind === 'Python' || b.kind === 'Reference output' ? (
                          <pre>{b.body}</pre>
                        ) : b.kind === 'Hint' ? (
                          <details>
                            <summary>Show hint</summary>
                            <Preview text={b.body} />
                          </details>
                        ) : (
                          <Preview
                            text={
                              b.kind === 'Equation'
                                ? '$$\n' + b.body + '\n$$'
                                : b.body
                            }
                          />
                        )}
                      </div>
                    ))}
                  </section>
                )}

                {activeActivity.id === 'Viva notes' && (
                  <section className="lab-editorial-section">
                    <h3>
                      {demo
                        ? 'Viva practice · 30 questions (synthetic churn demonstration)'
                        : `Viva defense questions for ${title}`}
                    </h3>
                    {buildProjectVivaQuestions({
                      isDemo: demo,
                      title,
                      guide: g,
                      practice: p,
                      churnViva:
                        activeActivity.vivaQuestions ||
                        viva.map(([q, a], idx) => ({
                          number: idx + 1,
                          question: q,
                          answer: a,
                        })),
                    }).map((vq) => (
                      <details key={vq.number} className="lab-brief-details">
                        <summary>
                          {vq.number}. {vq.question}
                        </summary>
                        <p>{vq.answer}</p>
                      </details>
                    ))}
                  </section>
                )}
              </div>
            )}

            {tab === 'Write' && (prevSel || nextSel) && (
              <nav className="lab-bottom-pager" aria-label="Sequential section navigation">
                {prevSel ? (
                  <button
                    type="button"
                    className="lab-bottom-pager-btn prev"
                    onClick={() => select(prevSel)}
                  >
                    <span className="lab-bottom-pager-kicker">← Previous</span>
                    <span className="lab-bottom-pager-title">
                      {getSelectionTitle(prevSel)}
                    </span>
                  </button>
                ) : (
                  <div />
                )}
                {nextSel ? (
                  <button
                    type="button"
                    className="lab-bottom-pager-btn next"
                    onClick={() => select(nextSel)}
                  >
                    <span className="lab-bottom-pager-kicker">Next →</span>
                    <span className="lab-bottom-pager-title">
                      {getSelectionTitle(nextSel)}
                    </span>
                  </button>
                ) : (
                  <div />
                )}
              </nav>
            )}

            {/* NOTEBOOK TAB */}
            {tab === 'Notebook' && (
              <div key={`nb-${selKey}`}>
                {demo && <Threshold insert={insertIntoDraft} />}
                <p>
                  Download a private copy, upload it in{' '}
                  <a
                    target="_blank"
                    rel="noreferrer"
                    href="https://colab.research.google.com/"
                  >
                    Google Colab ↗
                  </a>
                  , run all cells, then save with outputs and import the IPYNB.
                  Review code before running. This page displays saved outputs
                  only.
                </p>
                <div className="actions">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      run(async () => {
                        const r = await fetch(
                          demo
                            ? '/churn-lab.ipynb'
                            : '/projects/' + project + '/notebook',
                        );
                        if (!r.ok)
                          throw Error(
                            'Starter unavailable. Check project access.',
                          );
                        load(await r.text(), 'Instructor reference');
                      })
                    }
                  >
                    {w.notebook
                      ? 'Reset to original'
                      : 'Create my notebook copy'}
                  </button>
                  {w.notebook && (
                    <>
                      <button
                        type="button"
                        onClick={() => download(project + '.ipynb', w.notebook)}
                      >
                        Download IPYNB
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          run(() => exportWork(title, w, 'research.py'))
                        }
                      >
                        Python script
                      </button>
                    </>
                  )}
                </div>
                <label>
                  Import notebook and sync outputs
                  <input
                    type="file"
                    accept=".ipynb"
                    disabled={busy}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (f)
                        run(async () => {
                          if (f.size > 2700000)
                            throw Error('Select a smaller notebook.');
                          load(await f.text(), 'Student import · ' + f.name);
                        });
                    }}
                  />
                </label>
                <GoogleAccess
                  disabled={dirty || busy}
                  fallback={
                    clientId &&
                    w.notebook && (
                      <div className="actions">
                        <Script src="https://accounts.google.com/gsi/client" />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            run(async () =>
                              patch({ driveId: await drive(w.notebook) }),
                            )
                          }
                        >
                          Create Google Drive copy
                        </button>
                        {w.driveId && (
                          <>
                            <a
                              target="_blank"
                              rel="noreferrer"
                              href={
                                'https://colab.research.google.com/drive/' +
                                encodeURIComponent(w.driveId)
                              }
                            >
                              Open copy in Colab
                            </a>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                run(async () =>
                                  load(
                                    await drive('', w.driveId),
                                    'Student Drive sync',
                                    w.driveId,
                                  ),
                                )
                              }
                            >
                              Sync saved outputs
                            </button>
                          </>
                        )}
                      </div>
                    )
                  }
                >
                  {w.notebook && (
                    <>
                      {!w.driveId ? (
                        <button
                          type="button"
                          disabled={busy || dirty}
                          onClick={() => run(() => cloud('create'))}
                        >
                          Create Google Drive copy
                        </button>
                      ) : (
                        <>
                          <a
                            className="button primary"
                            target="_blank"
                            rel="noreferrer"
                            href={
                              'https://colab.research.google.com/drive/' +
                              encodeURIComponent(w.driveId)
                            }
                          >
                            Open copy in Colab ↗
                          </a>
                          <button
                            type="button"
                            disabled={busy || dirty}
                            onClick={() => run(() => cloud('sync'))}
                          >
                            Sync saved outputs
                          </button>
                        </>
                      )}
                    </>
                  )}
                </GoogleAccess>
                <details>
                  <summary>Import history</summary>
                  {w.history.map((h, i) => (
                    <p key={i}>{h}</p>
                  ))}
                </details>
                {activeCell && (
                  <>
                    <strong>{w.source}</strong>
                    <div className="actions">
                      <select
                        aria-label="Notebook cell"
                        value={cell}
                        onChange={(e) => choose(Number(e.target.value))}
                      >
                        {entries.map((c, i) => (
                          <option key={i} value={i}>
                            {i + 1} · {c.code ? 'Code' : 'Notes'} ·{' '}
                            {c.text.slice(0, 45)}
                          </option>
                        ))}
                      </select>
                    </div>
                    {activeCell.code ? (
                      <>
                        {entries[cell - 1] && !entries[cell - 1].code && (
                          <Preview text={entries[cell - 1].text} />
                        )}
                        <pre>{activeCell.text}</pre>
                        <button
                          type="button"
                          onClick={() =>
                            run(async () => {
                              await navigator.clipboard.writeText(activeCell.text);
                            })
                          }
                        >
                          Copy code
                        </button>
                        <details>
                          <summary>
                            How to write this in chapters 3 and 4
                          </summary>
                          <p>
                            In chapter 3 justify the method and identify the
                            independent unit ({p?.group}). In chapter 4 record
                            the exact packages, seed, settings and checks from
                            your own run. Separate what you planned from what
                            actually ran.
                          </p>
                          {demo && w.source === 'Instructor reference' && (
                            <p>
                              The reference example uses a stratified 75/25
                              split with seed 42. Stratification keeps the
                              proportions of retained and departing customers
                              similar. The seed is arbitrary and lets you repeat
                              the split. Check that no customer appears on both
                              sides.
                            </p>
                          )}
                        </details>
                      </>
                    ) : (
                      <Preview text={activeCell.text} />
                    )}
                    {activeCell.output && (
                      <>
                        <h2>Saved output</h2>
                        <pre>{activeCell.output}</pre>
                        <button
                          type="button"
                          onClick={() =>
                            insertIntoDraft(
                              w.source +
                              ' · cell ' +
                              (cell + 1) +
                              '\n\n~~~text\n' +
                              activeCell.output +
                              '\n~~~',
                            )
                          }
                        >
                          Insert output in {s}
                        </button>
                      </>
                    )}
                    {activeCell.images.map((img, i) => (
                      <div key={i}>
                        <img
                          alt={'Notebook figure ' + (i + 1)}
                          src={'data:image/png;base64,' + img}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            insertIntoDraft(
                              'Figure ' +
                              (i + 1) +
                              ' — ' +
                              w.source +
                              ', cell ' +
                              (cell + 1) +
                              ' (see attached notebook).',
                            )
                          }
                        >
                          Insert figure reference in {s}
                        </button>
                      </div>
                    ))}
                    <button type="button" onClick={() => view('Mentor')}>
                      Discuss this cell
                    </button>
                  </>
                )}
              </div>
            )}

            {/* SOURCES TAB */}
            {tab === 'Sources' && (
              <div key={`src-${selKey}`}>
                <p>
                  Check the original source before citing. Add the author, date,
                  title, venue and verified identifier. Use the literature
                  matrix to compare evidence.
                </p>
                {verifiedReferences.map((r) => (
                  <div className="actions" key={r.url}>
                    <a target="_blank" rel="noreferrer" href={r.url}>
                      {r.label}
                    </a>
                    <button type="button" onClick={() => addRef(r.label + ' ' + r.url)}>
                      Save source
                    </button>
                  </div>
                ))}
                <textarea
                  aria-label="Citation"
                  value={refInput}
                  onChange={(e) => cite(e.target.value)}
                />
                <button type="button" onClick={() => addRef(refInput)}>
                  Add citation
                </button>
                {w.refs.map((r, i) => (
                  <p key={i}>
                    [{i + 1}] {r}{' '}
                    <button type="button" onClick={() => insertIntoDraft('[' + (i + 1) + ']')}>
                      Cite in {s}
                    </button>{' '}
                    <button
                      type="button"
                      onClick={() => {
                        const t = prompt('Edit citation', r);
                        if (t?.trim())
                          patch({
                            refs: w.refs.map((x, j) => (i === j ? t : x)),
                          });
                      }}
                    >
                      Edit
                    </button>
                  </p>
                ))}
              </div>
            )}

            {/* MENTOR TAB */}
            <div hidden={tab !== 'Mentor'}>
              <ProjectMentor
                projectId={project}
                projectTitle={title}
                independentUnit={p?.group}
                method={g?.method}
                context={mentorContext}
                sectionKey={selKey}
                sectionTitle={sectionTitle}
              />
            </div>

            {/* REVIEW TAB */}
            {tab === 'Review' && (
              <div key={`rev-${selKey}`}>
                {selection.kind === 'activity' ? (
                  <>
                    <p>
                      Share a snapshot of <strong>{s}</strong> with authorized
                      reviewers. Later edits stay private until submitted again.
                    </p>
                    <button
                      type="button"
                      disabled={dirty || busy || !draft.trim()}
                      onClick={() =>
                        run(async () => {
                          const result = await request(project, 'submit', {
                            revision: rev.current,
                            section: s,
                          });
                          updateReviews([result, ...reviews]);
                        })
                      }
                    >
                      Submit {s} for review
                    </button>
                    {currentReviews.map((r) => (
                      <div className="lesson" key={r.id}>
                        {r.createdAt.slice(0, 16)} ·{' '}
                        {r.approved
                          ? 'Approved'
                          : r.feedback
                            ? 'Revision requested'
                            : 'Awaiting review'}
                        <p>{r.feedback}</p>
                      </div>
                    ))}
                    <p>Reload after saving to check for new feedback.</p>
                  </>
                ) : (
                  <>
                    <p>
                      Select any activity inside{' '}
                      <strong>{activeOverview?.title}</strong> to submit its draft
                      for instructor review. Recent submissions for this project
                      appear below.
                    </p>
                    {reviews.length === 0 ? (
                      <p className="muted">No sections submitted for review yet.</p>
                    ) : (
                      reviews.map((r) => (
                        <div className="lesson" key={r.id}>
                          <strong>{r.section}</strong> · {r.createdAt.slice(0, 16)} ·{' '}
                          {r.approved
                            ? 'Approved'
                            : r.feedback
                              ? 'Revision requested'
                              : 'Awaiting review'}
                          {r.feedback && <p>{r.feedback}</p>}
                        </div>
                      ))
                    )}
                  </>
                )}
              </div>
            )}

            {/* EXPORT TAB */}
            {tab === 'Export' && (
              <div key={`exp-${selKey}`}>
                <p>
                  Print the formatted preview below to PDF. Word and LaTeX
                  preserve draft text including Markdown markup. The project ZIP
                  also includes your notebook, sources and private snapshots.
                </p>
                <div className="actions">
                  {[
                    'thesis.md',
                    'thesis.docx',
                    'thesis.tex',
                    'sources.bib',
                    'project.zip',
                  ].map((f) => (
                    <button
                      key={f}
                      type="button"
                      disabled={busy}
                      onClick={() => run(() => exportWork(title, w, f))}
                    >
                      {f}
                    </button>
                  ))}
                  <button type="button" onClick={() => window.print()}>
                    Print / PDF
                  </button>
                </div>
              </div>
            )}
          </article>
        </div>
      </div>

      {tab === 'Export' && (
        <div className="labprint">
          {manuscript(title, w).map(([k, t]) => (
            <section key={k}>
              <h2>{k}</h2>
              <Preview text={t} />
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
