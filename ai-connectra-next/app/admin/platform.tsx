'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import notebookRuns from '@/notebook-test-results.json';
import { Icon } from '@/components/icon';
import { ReviewForm } from './review-form';

export type AdminProjectRow = {
  id: string;
  discipline: string;
  position: number;
  published: boolean;
  data: Record<string, unknown>;
};

type Lesson = {
  id: string;
  courseId: string;
  title: string;
  body: string;
  position: number;
};

type Course = {
  id: string;
  title: string;
  description: string;
  published: boolean;
  premium: boolean;
  lessons: Lesson[];
};

type Report = {
  courses: Course[];
  students: { id: string; displayName: string; createdAt: string }[];
  subscriptions: { userId: string; status: string; updatedAt?: string }[];
  bookmarks: number;
  progress: number;
  progressList?: {
    userId: string;
    projectId: string;
    percent: number;
    updatedAt: string;
  }[];
  projects: number;
  events: { kind: string; _count: number }[];
  settings: { key: string; value: string }[];
  aiUsage?: { id: string; count: number }[];
  reviews?: {
    projectId: string;
    role: string;
    note: string;
    createdAt: string;
  }[];
  reviewsCount?: number;
  projectAccess?: {
    userId: string;
    projectId: string;
    note: string;
    createdAt: string;
    email: string | null;
    name: string | null;
  }[];
  status?: {
    billingEnabled: boolean;
    geminiConfigured: boolean;
    openaiConfigured: boolean;
    supportEmailConfigured: boolean;
  };
};

type SectionId =
  | 'Overview'
  | 'Projects & QA'
  | 'Courses & Lessons'
  | 'Submissions'
  | 'Students & Billing'
  | 'Media & Assets'
  | 'AI & Usage'
  | 'Settings & SEO';

const SECTIONS: { id: SectionId; icon: string }[] = [
  { id: 'Overview', icon: 'chart' },
  { id: 'Projects & QA', icon: 'folder' },
  { id: 'Courses & Lessons', icon: 'book' },
  { id: 'Submissions', icon: 'check' },
  { id: 'Students & Billing', icon: 'user' },
  { id: 'Media & Assets', icon: 'database' },
  { id: 'AI & Usage', icon: 'network' },
  { id: 'Settings & SEO', icon: 'settings' },
];

export default function PlatformAdmin({
  rows,
  refreshProjects,
  onSignOut,
  userEmail,
}: {
  rows: AdminProjectRow[];
  refreshProjects: () => Promise<void>;
  onSignOut: () => Promise<void>;
  userEmail?: string;
}) {
  const [tab, setTab] = useState<SectionId>('Overview');
  const [report, setReport] = useState<Report | null>(null);
  const [msg, setMsg] = useState('');

  // Projects & QA editor state
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState('');
  const [advanced, setAdvanced] = useState(false);

  // Courses & Lessons state
  const [course, setCourse] = useState({
    id: '',
    title: '',
    description: '',
    published: false,
    premium: false,
  });
  const [lesson, setLesson] = useState({
    id: '',
    courseId: '',
    title: '',
    body: '',
    position: 0,
  });

  // Media & Assets state
  const [uploads, setUploads] = useState<string[]>([]);
  const [copiedUrl, setCopiedUrl] = useState('');

  // AI Drafting state
  const [prompt, setPrompt] = useState('');
  const [answer, setAnswer] = useState('');

  // SEO settings state
  const [key, setKey] = useState('siteTitle');
  const [value, setValue] = useState('');

  // Manual cash / per-project access state
  const [grantEmail, setGrantEmail] = useState('');
  const [grantProjectId, setGrantProjectId] = useState('');
  const [grantNote, setGrantNote] = useState('');

  async function api(path: string, init: RequestInit = {}) {
    const r = await fetch('/api/admin/' + path, init);
    const j = await r.json();
    if (!r.ok) throw Error(j.error || 'Request failed');
    return j;
  }

  async function refreshPlatform() {
    try {
      const data = (await api('platform')) as Report;
      setReport(data);
      const currentSetting = data.settings.find((s) => s.key === key)?.value;
      if (currentSetting !== undefined && !value) setValue(currentSetting);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    }
  }

  useEffect(() => {
    void refreshPlatform();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function savePlatform(data: unknown) {
    try {
      await api('platform', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      setMsg('Saved');
      await refreshPlatform();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    }
  }

  async function runAction(fn: () => Promise<void>) {
    setMsg('');
    try {
      await fn();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    }
  }

  let parsed: AdminProjectRow | null = null;
  try {
    parsed = draft ? (JSON.parse(draft) as AdminProjectRow) : null;
  } catch {
    parsed = null;
  }

  function updateField(k: string, v: unknown) {
    if (!parsed) return;
    setDraft(
      JSON.stringify(
        { ...parsed, data: { ...parsed.data, [k]: v } },
        null,
        2,
      ),
    );
  }

  function updateRow(k: string, v: unknown) {
    if (!parsed) return;
    setDraft(JSON.stringify({ ...parsed, [k]: v }, null, 2));
  }

  const newRow: AdminProjectRow = {
    id: '',
    discipline: 'eee',
    position: 100,
    published: false,
    data: {
      title: '',
      difficulty: 'Beginner',
      summary: '',
      description: '',
      tech_stack: [],
      data_pipeline: [],
    },
  };

  const filteredProjects = useMemo(
    () =>
      rows.filter((r) =>
        `${r.id} ${String(r.data.title || '')} ${r.discipline}`
          .toLowerCase()
          .includes(query.toLowerCase().trim()),
      ),
    [rows, query],
  );

  const projectTitleMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const r of rows) m.set(r.id, String(r.data.title || r.id));
    return m;
  }, [rows]);

  const studentNameMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const s of report?.students || []) {
      m.set(s.id, s.displayName || s.id.slice(0, 8));
    }
    return m;
  }, [report?.students]);

  const totalEvents30d =
    report?.events.reduce((sum, e) => sum + e._count, 0) ?? 0;

  function sectionCount(id: SectionId): number | undefined {
    switch (id) {
      case 'Projects & QA':
        return rows.length;
      case 'Courses & Lessons':
        return report?.courses.length;
      case 'Submissions':
        return report?.progressList?.length ?? report?.progress;
      case 'Students & Billing':
        return report?.students.length;
      default:
        return undefined;
    }
  }

  return (
    <section className="admin-shell" aria-label="AI Connectra Admin Panel">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <strong>AI Connectra Admin</strong>
          <span>{userEmail || 'Administrator Console'}</span>
        </div>

        <nav aria-label="Admin sections" style={{ display: 'grid', gap: 4 }}>
          {SECTIONS.map((s) => {
            const count = sectionCount(s.id);
            return (
              <button
                key={s.id}
                type="button"
                className="admin-nav-btn"
                aria-pressed={tab === s.id}
                onClick={() => {
                  setTab(s.id);
                  setMsg('');
                }}
              >
                <span className="admin-nav-left">
                  <Icon name={s.icon} size={16} />
                  <span>{s.id}</span>
                </span>
                {count !== undefined && (
                  <span className="admin-nav-count">{count}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <button
            type="button"
            className="admin-nav-btn"
            onClick={() =>
              void runAction(async () => {
                await Promise.all([refreshProjects(), refreshPlatform()]);
                setMsg('Refreshed');
              })
            }
          >
            <span className="admin-nav-left">
              <Icon name="activity" size={16} />
              <span>Refresh Data</span>
            </span>
          </button>
          <Link className="admin-nav-btn" href="/">
            <span className="admin-nav-left">
              <Icon name="arrow" size={16} />
              <span>Return to Site</span>
            </span>
          </Link>
          <button
            type="button"
            className="admin-nav-btn"
            onClick={() => void onSignOut()}
          >
            <span className="admin-nav-left">
              <Icon name="user" size={16} />
              <span>Sign out</span>
            </span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <div className="admin-topbar">
          <div>
            <span className="eyebrow">Administration · 8-Section Workspace</span>
            <h2>{tab}</h2>
          </div>
          {msg && (
            <p
              role="status"
              className="notice"
              style={{ margin: 0, padding: '7px 12px' }}
            >
              {msg}
            </p>
          )}
        </div>

        {/* 1. OVERVIEW */}
        {tab === 'Overview' && (
          <>
            <div className="admin-kpis">
              <div className="admin-kpi">
                <span>Published Projects</span>
                <strong>
                  {rows.filter((r) => r.published).length} / {rows.length}
                </strong>
              </div>
              <div className="admin-kpi">
                <span>Active Students</span>
                <strong>{report?.students.length ?? '—'}</strong>
              </div>
              <div className="admin-kpi">
                <span>Courses</span>
                <strong>{report?.courses.length ?? '—'}</strong>
              </div>
              <div className="admin-kpi">
                <span>30-Day Tracked Events</span>
                <strong>{totalEvents30d}</strong>
              </div>
            </div>

            <div className="two-grid">
              <section className="plain-card">
                <h3>30-Day Activity Breakdown</h3>
                {report?.events.length ? (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Event</th>
                          <th>Count</th>
                        </tr>
                      </thead>
                      <tbody>
                        {report.events.map((e) => (
                          <tr key={e.kind}>
                            <td>{e.kind}</td>
                            <td>
                              <strong>{e._count}</strong>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="muted">No analytics events recorded in the last 30 days.</p>
                )}
              </section>

              <section className="plain-card">
                <h3>Recent Project Reviews ({report?.reviewsCount ?? 0})</h3>
                {report?.reviews?.length ? (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Project</th>
                          <th>Role</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {report.reviews.slice(0, 6).map((rev, i) => (
                          <tr key={`${rev.projectId}-${rev.role}-${i}`}>
                            <td>
                              <strong>{rev.projectId.toUpperCase()}</strong>
                            </td>
                            <td>
                              <span className="admin-badge ok">{rev.role}</span>
                            </td>
                            <td className="muted">{rev.createdAt.slice(0, 10)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="muted">
                    No technical or academic reviews recorded yet. Open{' '}
                    <strong>Projects &amp; QA</strong> to sign off a guide.
                  </p>
                )}
              </section>
            </div>
          </>
        )}

        {/* 2. PROJECTS & QA */}
        {tab === 'Projects & QA' && (
          <div className="admin-split">
            <section className="plain-card" style={{ padding: 16 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 10,
                }}
              >
                <strong style={{ fontSize: '0.92rem' }}>
                  Catalog ({filteredProjects.length})
                </strong>
                <button
                  type="button"
                  className="button primary small"
                  onClick={() => setDraft(JSON.stringify(newRow, null, 2))}
                >
                  + New project
                </button>
              </div>
              <input
                className="field"
                placeholder="Search ID, title, or discipline…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <div className="admin-list">
                {filteredProjects.map((r) => {
                  const run = Object.hasOwn(notebookRuns.projects, r.id)
                    ? notebookRuns.projects[
                        r.id as keyof typeof notebookRuns.projects
                      ]
                    : undefined;
                  const nbOk = Boolean(
                    run && run.sha256 === r.data.notebookSha256,
                  );
                  return (
                    <button
                      key={r.id}
                      type="button"
                      className={
                        parsed?.id === r.id ? 'admin-item active' : 'admin-item'
                      }
                      onClick={() => setDraft(JSON.stringify(r, null, 2))}
                    >
                      <strong style={{ fontSize: '0.88rem' }}>
                        {r.id.toUpperCase()} · {String(r.data.title || 'Untitled')}
                      </strong>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <span
                          className={
                            r.published ? 'admin-badge ok' : 'admin-badge warn'
                          }
                        >
                          {r.published ? 'Published' : 'Draft'}
                        </span>
                        {nbOk && (
                          <span className="admin-badge ok">Notebook OK</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="plain-card">
              <h3>Project Editor &amp; QA Sign-off</h3>
              <p className="muted">
                Manage core content and publication status. Use the advanced
                JSON editor for structured guide fields.
              </p>

              {parsed && (
                <div className="admin-form-grid">
                  <label>
                    Project ID
                    <input
                      className="field"
                      value={parsed.id}
                      onChange={(e) => updateRow('id', e.target.value)}
                    />
                  </label>
                  <label>
                    Discipline
                    <input
                      className="field"
                      value={parsed.discipline}
                      onChange={(e) => updateRow('discipline', e.target.value)}
                    />
                  </label>
                  <label>
                    Position
                    <input
                      className="field"
                      type="number"
                      min={0}
                      value={parsed.position}
                      onChange={(e) =>
                        updateRow('position', Number(e.target.value))
                      }
                    />
                  </label>
                  <label>
                    Difficulty
                    <select
                      className="field"
                      value={String(parsed.data?.difficulty || 'Beginner')}
                      onChange={(e) => updateField('difficulty', e.target.value)}
                    >
                      {['Beginner', 'Intermediate', 'Advanced'].map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                  </label>
                  <label style={{ gridColumn: '1 / -1' }}>
                    Title
                    <input
                      className="field"
                      value={String(parsed.data?.title || '')}
                      onChange={(e) => updateField('title', e.target.value)}
                    />
                  </label>
                  <label style={{ gridColumn: '1 / -1' }}>
                    Summary
                    <textarea
                      className="field"
                      rows={3}
                      value={String(parsed.data?.summary || '')}
                      onChange={(e) => updateField('summary', e.target.value)}
                    />
                  </label>
                  <label style={{ gridColumn: '1 / -1' }}>
                    Description
                    <textarea
                      className="field"
                      rows={4}
                      value={String(parsed.data?.description || '')}
                      onChange={(e) =>
                        updateField('description', e.target.value)
                      }
                    />
                  </label>
                  <label style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <input
                      type="checkbox"
                      checked={parsed.published}
                      onChange={(e) => updateRow('published', e.target.checked)}
                    />{' '}
                    Published
                  </label>
                  <label style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <input
                      type="checkbox"
                      checked={parsed.data.researchFocus === true}
                      onChange={(e) =>
                        updateField('researchFocus', e.target.checked)
                      }
                    />{' '}
                    Research-oriented discovery
                  </label>
                </div>
              )}

              <div className="actions" style={{ flexWrap: 'wrap', marginTop: 12 }}>
                <button
                  type="button"
                  className="button secondary small"
                  onClick={() => setAdvanced(!advanced)}
                >
                  {advanced ? 'Hide' : 'Show'} advanced JSON editor
                </button>
                <button
                  type="button"
                  className="button primary small"
                  disabled={!parsed}
                  onClick={() =>
                    void runAction(async () => {
                      await api('projects', {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: draft,
                      });
                      await refreshProjects();
                      setMsg('Project saved');
                    })
                  }
                >
                  Save project
                </button>
                <button
                  type="button"
                  className="button secondary small"
                  disabled={!parsed?.id}
                  onClick={() =>
                    void runAction(async () => {
                      const id = JSON.parse(draft).id;
                      if (confirm('Permanently delete ' + id + '?')) {
                        await api('projects?id=' + encodeURIComponent(id), {
                          method: 'DELETE',
                        });
                        setDraft('');
                        await refreshProjects();
                        setMsg('Project deleted');
                      }
                    })
                  }
                >
                  Delete
                </button>
              </div>

              {(advanced || !parsed) && (
                <textarea
                  aria-label="Project JSON"
                  className="field"
                  style={{
                    width: '100%',
                    minHeight: 340,
                    fontFamily: 'var(--mono)',
                    marginTop: 12,
                  }}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Select a project from the left or click + New project"
                />
              )}

              {parsed?.id && (
                <div style={{ marginTop: 20 }}>
                  <ReviewForm key={parsed.id} project={parsed} />
                </div>
              )}
            </section>
          </div>
        )}

        {/* 3. COURSES & LESSONS */}
        {tab === 'Courses & Lessons' && (
          <div className="admin-split">
            <section className="plain-card" style={{ padding: 16 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 10,
                }}
              >
                <strong>Courses ({report?.courses.length ?? 0})</strong>
                <button
                  type="button"
                  className="button primary small"
                  onClick={() =>
                    setCourse({
                      id: '',
                      title: '',
                      description: '',
                      published: false,
                      premium: false,
                    })
                  }
                >
                  + New course
                </button>
              </div>
              <div className="admin-list">
                {report?.courses.map((c) => (
                  <div
                    key={c.id}
                    className={
                      course.id === c.id ? 'admin-item active' : 'admin-item'
                    }
                  >
                    <button
                      type="button"
                      style={{
                        background: 'none',
                        border: 0,
                        padding: 0,
                        textAlign: 'left',
                        cursor: 'pointer',
                        color: 'inherit',
                      }}
                      onClick={() => setCourse(c)}
                    >
                      <strong>{c.title}</strong>
                    </button>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span
                        className={
                          c.published ? 'admin-badge ok' : 'admin-badge warn'
                        }
                      >
                        {c.published ? 'Published' : 'Draft'}
                      </span>
                      <span className="admin-badge">
                        {c.premium ? 'Premium' : 'Free'}
                      </span>
                      <button
                        type="button"
                        className="copy-inline"
                        onClick={() =>
                          setLesson({
                            id: '',
                            courseId: c.id,
                            title: '',
                            body: '',
                            position: c.lessons.length,
                          })
                        }
                      >
                        + Lesson ({c.lessons.length})
                      </button>
                    </div>
                    {c.lessons.map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        className="copy-inline"
                        style={{ marginLeft: 0, justifyContent: 'flex-start' }}
                        onClick={() => setLesson(l)}
                      >
                        {l.position + 1}. {l.title}
                      </button>
                    ))}
                  </div>
                ))}
                {!report?.courses.length && (
                  <p className="muted">No courses yet. Create one to begin.</p>
                )}
              </div>
            </section>

            <div style={{ display: 'grid', gap: 18 }}>
              <section className="plain-card">
                <h3>Course Editor</h3>
                <div className="admin-form-grid">
                  <label style={{ gridColumn: '1 / -1' }}>
                    Title
                    <input
                      className="field"
                      placeholder="Course title"
                      value={course.title}
                      onChange={(e) =>
                        setCourse({ ...course, title: e.target.value })
                      }
                    />
                  </label>
                  <label style={{ gridColumn: '1 / -1' }}>
                    Description
                    <textarea
                      className="field"
                      rows={3}
                      placeholder="Course description"
                      value={course.description}
                      onChange={(e) =>
                        setCourse({ ...course, description: e.target.value })
                      }
                    />
                  </label>
                  <label style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <input
                      type="checkbox"
                      checked={course.published}
                      onChange={(e) =>
                        setCourse({ ...course, published: e.target.checked })
                      }
                    />{' '}
                    Published
                  </label>
                  <label style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <input
                      type="checkbox"
                      checked={course.premium}
                      onChange={(e) =>
                        setCourse({ ...course, premium: e.target.checked })
                      }
                    />{' '}
                    Premium subscription
                  </label>
                </div>
                <button
                  type="button"
                  className="button primary small"
                  onClick={() =>
                    void savePlatform({ action: 'course', ...course })
                  }
                >
                  Save course
                </button>
              </section>

              <section className="plain-card">
                <h3>Lesson Editor</h3>
                <div className="admin-form-grid">
                  <label>
                    Course
                    <select
                      className="field"
                      value={lesson.courseId}
                      onChange={(e) =>
                        setLesson({ ...lesson, courseId: e.target.value })
                      }
                    >
                      <option value="">Select course</option>
                      {report?.courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Position
                    <input
                      className="field"
                      type="number"
                      min={0}
                      value={lesson.position}
                      onChange={(e) =>
                        setLesson({
                          ...lesson,
                          position: Number(e.target.value),
                        })
                      }
                    />
                  </label>
                  <label style={{ gridColumn: '1 / -1' }}>
                    Lesson Title
                    <input
                      className="field"
                      placeholder="Lesson title"
                      value={lesson.title}
                      onChange={(e) =>
                        setLesson({ ...lesson, title: e.target.value })
                      }
                    />
                  </label>
                  <label style={{ gridColumn: '1 / -1' }}>
                    Learning Material
                    <textarea
                      className="field"
                      rows={5}
                      placeholder="Lesson body / instructions"
                      value={lesson.body}
                      onChange={(e) =>
                        setLesson({ ...lesson, body: e.target.value })
                      }
                    />
                  </label>
                </div>
                <button
                  type="button"
                  className="button primary small"
                  onClick={() =>
                    void savePlatform({ action: 'lesson', ...lesson })
                  }
                >
                  Save lesson
                </button>
              </section>
            </div>
          </div>
        )}

        {/* 4. SUBMISSIONS & STUDENT PROGRESS */}
        {tab === 'Submissions' && (
          <section className="plain-card">
            <h3>Student Project Progress &amp; Milestone Tracking</h3>
            <p className="muted">
              Tracks recorded student progress across projects. Total bookmarks:{' '}
              <strong>{report?.bookmarks ?? 0}</strong> · Active progress
              records: <strong>{report?.progress ?? 0}</strong>.
            </p>
            {report?.progressList?.length ? (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Project</th>
                      <th>Completion</th>
                      <th>Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.progressList.map((pr, idx) => (
                      <tr key={`${pr.userId}-${pr.projectId}-${idx}`}>
                        <td>{studentNameMap.get(pr.userId) || pr.userId.slice(0, 8)}</td>
                        <td>
                          <Link href={`/projects/${pr.projectId}`}>
                            {pr.projectId.toUpperCase()} ·{' '}
                            {projectTitleMap.get(pr.projectId) || ''}
                          </Link>
                        </td>
                        <td style={{ minWidth: 160 }}>
                          <div className="progress-track">
                            <span style={{ width: `${pr.percent}%` }} />
                          </div>
                          <small className="muted">{pr.percent}%</small>
                        </td>
                        <td className="muted">{pr.updatedAt.slice(0, 10)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="muted">
                No student milestone progress recorded yet.
              </p>
            )}
          </section>
        )}

        {/* 5. STUDENTS & BILLING */}
        {tab === 'Students & Billing' && (
          <>
            <div className="admin-kpis">
              <div className="admin-kpi">
                <span>Total Students</span>
                <strong>{report?.students.length ?? 0}</strong>
              </div>
              <div className="admin-kpi">
                <span>Granted Project Access</span>
                <strong>{report?.projectAccess?.length ?? 0}</strong>
              </div>
              <div className="admin-kpi">
                <span>Bookmarks</span>
                <strong>{report?.bookmarks ?? 0}</strong>
              </div>
              <div className="admin-kpi">
                <span>Subscriptions</span>
                <strong>{report?.subscriptions.length ?? 0}</strong>
              </div>
            </div>

            <section className="plain-card" style={{ marginBottom: 18 }}>
              <h3>Grant Cash / Manual Project Access</h3>
              <p className="muted">
                When a student pays in cash (or bKash/bank transfer), enter
                their registered email and select the specific project to unlock.
              </p>
              <div className="admin-form-grid">
                <label>
                  Student Email
                  <input
                    className="field"
                    type="email"
                    placeholder="student@example.com"
                    value={grantEmail}
                    onChange={(e) => setGrantEmail(e.target.value)}
                  />
                </label>
                <label>
                  Project
                  <select
                    className="field"
                    value={grantProjectId}
                    onChange={(e) => setGrantProjectId(e.target.value)}
                  >
                    <option value="">Select project…</option>
                    {rows.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.id.toUpperCase()} — {String(r.data.title || '')}
                      </option>
                    ))}
                  </select>
                </label>
                <label style={{ gridColumn: '1 / -1' }}>
                  Payment Note (optional)
                  <input
                    className="field"
                    placeholder="e.g. Cash paid 2026-12-06 / Receipt #104"
                    value={grantNote}
                    onChange={(e) => setGrantNote(e.target.value)}
                  />
                </label>
              </div>
              <button
                type="button"
                className="button primary small"
                disabled={!grantEmail.trim() || !grantProjectId}
                onClick={() =>
                  void runAction(async () => {
                    await savePlatform({
                      action: 'grantProject',
                      email: grantEmail,
                      projectId: grantProjectId,
                      note: grantNote,
                    });
                    setGrantEmail('');
                    setGrantNote('');
                  })
                }
              >
                Grant Project Access
              </button>

              {report?.projectAccess && report.projectAccess.length > 0 && (
                <div className="admin-table-wrap" style={{ marginTop: 18 }}>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Project</th>
                        <th>Note</th>
                        <th>Granted</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.projectAccess.map((pa) => (
                        <tr key={`${pa.userId}-${pa.projectId}`}>
                          <td>{pa.email || pa.name || pa.userId.slice(0, 8)}</td>
                          <td>
                            <strong>{pa.projectId.toUpperCase()}</strong>
                          </td>
                          <td className="muted">{pa.note || '—'}</td>
                          <td className="muted">
                            {String(pa.createdAt).slice(0, 10)}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="button secondary small"
                              onClick={() =>
                                void savePlatform({
                                  action: 'revokeProject',
                                  userId: pa.userId,
                                  projectId: pa.projectId,
                                })
                              }
                            >
                              Revoke
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <div className="two-grid">
              <section className="plain-card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}
                >
                  <h3 style={{ margin: 0 }}>Students Directory</h3>
                  <button
                    type="button"
                    className="button secondary small"
                    onClick={() => {
                      const csv =
                        'id,displayName,createdAt\n' +
                        (report?.students
                          .map(
                            (s) =>
                              `${s.id},"${(s.displayName || '').replace(/"/g, '""')}",${s.createdAt}`,
                          )
                          .join('\n') || '');
                      const url = URL.createObjectURL(
                        new Blob([csv], { type: 'text/csv' }),
                      );
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'connectra-students.csv';
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    Export CSV
                  </button>
                </div>
                {report?.students.length ? (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Joined</th>
                        </tr>
                      </thead>
                      <tbody>
                        {report.students.map((s) => (
                          <tr key={s.id}>
                            <td>{s.displayName || 'Unnamed student'}</td>
                            <td className="muted">{s.createdAt.slice(0, 10)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="muted">No student profiles recorded yet.</p>
                )}
              </section>

              <section className="plain-card">
                <h3>Subscriptions</h3>
                {report?.subscriptions.length ? (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>User ID</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {report.subscriptions.map((s) => (
                          <tr key={s.userId}>
                            <td>{s.userId.slice(0, 12)}…</td>
                            <td>
                              <span
                                className={
                                  s.status === 'active'
                                    ? 'admin-badge ok'
                                    : 'admin-badge'
                                }
                              >
                                {s.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="muted">No active subscriptions recorded.</p>
                )}
              </section>
            </div>
          </>
        )}

        {/* 6. MEDIA & ASSETS */}
        {tab === 'Media & Assets' && (
          <section className="plain-card">
            <h3>Upload Project Media</h3>
            <p className="muted">
              Upload PNG, JPEG, or WebP images (up to 3 MB) to your{' '}
              <code>project-media</code> storage bucket.
            </p>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  void runAction(async () => {
                    const body = new FormData();
                    body.append('file', f);
                    const j = await api('upload', { method: 'POST', body });
                    setUploads((prev) => [j.url, ...prev]);
                    setMsg('Uploaded: ' + j.url);
                  });
                }
              }}
            />

            {uploads.length > 0 && (
              <div className="card-grid" style={{ marginTop: 18 }}>
                {uploads.map((url) => (
                  <article key={url} className="plain-card" style={{ padding: 14 }}>
                    <img
                      src={url}
                      alt="Uploaded project asset"
                      style={{
                        width: '100%',
                        height: 140,
                        objectFit: 'cover',
                        borderRadius: 8,
                        marginBottom: 10,
                      }}
                    />
                    <button
                      type="button"
                      className="button secondary small"
                      onClick={() => {
                        void navigator.clipboard?.writeText(url);
                        setCopiedUrl(url);
                      }}
                    >
                      {copiedUrl === url ? 'Copied URL' : 'Copy Image URL'}
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* 7. AI & USAGE */}
        {tab === 'AI & Usage' && (
          <div className="two-grid">
            <section className="plain-card">
              <h3>AI Service Status &amp; Usage</h3>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                <span
                  className={
                    report?.status?.geminiConfigured
                      ? 'admin-badge ok'
                      : 'admin-badge warn'
                  }
                >
                  Gemini API:{' '}
                  {report?.status?.geminiConfigured ? 'Configured' : 'Not set'}
                </span>
                <span
                  className={
                    report?.status?.openaiConfigured
                      ? 'admin-badge ok'
                      : 'admin-badge'
                  }
                >
                  OpenAI Fallback:{' '}
                  {report?.status?.openaiConfigured ? 'Configured' : 'Not set'}
                </span>
              </div>
              {report?.aiUsage?.length ? (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Bucket / Feature</th>
                        <th>Request Count</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.aiUsage.map((u) => (
                        <tr key={u.id}>
                          <td>{u.id}</td>
                          <td>
                            <strong>{u.count}</strong>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="muted">No AI usage counters recorded yet.</p>
              )}
            </section>

            <section className="plain-card">
              <h3>AI Drafting Assistant</h3>
              <p className="muted">
                Draft project summaries, rubrics, or learning objectives using
                the server-side AI endpoint.
              </p>
              <textarea
                aria-label="AI prompt"
                className="field"
                rows={4}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask the AI assistant to draft a rubric or project overview…"
              />
              <button
                type="button"
                className="button primary small"
                style={{ marginTop: 10 }}
                disabled={!prompt.trim()}
                onClick={() =>
                  void runAction(async () => {
                    const j = await api('ai', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ prompt }),
                    });
                    setAnswer(j.text);
                  })
                }
              >
                Generate draft
              </button>
              {answer && (
                <pre className="code-block" style={{ marginTop: 12 }}>
                  {answer}
                </pre>
              )}
            </section>
          </div>
        )}

        {/* 8. SETTINGS & SEO */}
        {tab === 'Settings & SEO' && (
          <div className="two-grid">
            <section className="plain-card">
              <h3>Site SEO &amp; Metadata</h3>
              <div className="admin-form-grid">
                <label style={{ gridColumn: '1 / -1' }}>
                  Setting Key
                  <select
                    className="field"
                    value={key}
                    onChange={(e) => {
                      const nextKey = e.target.value;
                      setKey(nextKey);
                      setValue(
                        report?.settings.find((s) => s.key === nextKey)
                          ?.value || '',
                      );
                    }}
                  >
                    <option value="siteTitle">Site title</option>
                    <option value="siteDescription">Site description</option>
                  </select>
                </label>
                <label style={{ gridColumn: '1 / -1' }}>
                  Value
                  <input
                    className="field"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="Enter metadata value"
                  />
                </label>
              </div>
              <button
                type="button"
                className="button primary small"
                onClick={() =>
                  void savePlatform({ action: 'setting', key, value })
                }
              >
                Save SEO
              </button>
            </section>

            <section className="plain-card">
              <h3>Operator &amp; Billing Configuration</h3>
              <p className="muted">
                Environment-controlled settings from your server configuration:
              </p>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <tbody>
                    <tr>
                      <td>Support Email (`SUPPORT_EMAIL`)</td>
                      <td>
                        <span
                          className={
                            report?.status?.supportEmailConfigured
                              ? 'admin-badge ok'
                              : 'admin-badge warn'
                          }
                        >
                          {report?.status?.supportEmailConfigured
                            ? 'Configured'
                            : 'Not set'}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td>Stripe Billing (`BILLING_ENABLED`)</td>
                      <td>
                        <span
                          className={
                            report?.status?.billingEnabled
                              ? 'admin-badge ok'
                              : 'admin-badge'
                          }
                        >
                          {report?.status?.billingEnabled
                            ? 'Enabled'
                            : 'Disabled'}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}
      </div>
    </section>
  );
}
