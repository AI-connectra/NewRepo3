'use client';

import {GoogleAccess} from '@/components/google-access';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import { Icon } from '@/components/icon';
import { disciplines } from '@/lib/taxonomy';

type Project = {
  id: string;
  discipline: string;
  data: { title: string; difficulty?: string };
};

type ProjectAccess = {
  projectId: string;
  note: string;
  grantedBy: string;
  createdAt: string;
};

type State = {
  profile: { displayName: string };
  bookmarks: { projectId: string }[];
  progress: { projectId: string; percent: number }[];
  subscription: null | { status: string };
  lessons: { lessonId: string }[];
  projectAccess?: ProjectAccess[];
  billingEnabled?: boolean;
};

type Course = {
  id: string;
  title: string;
  description: string;
  premium: boolean;
  lessons: { id: string; title: string; body: string | null }[];
};

const milestones = [
  'Scope and research question',
  'Dataset and validation plan',
  'Baseline implementation',
  'Independent evaluation',
  'Report and reproducibility archive',
];

const tabs = ['Overview', 'Projects', 'Saved', 'Courses', 'Account'] as const;
type Tab = (typeof tabs)[number];

const navItems: { tab: Tab; label: string; icon: string }[] = [
  { tab: 'Overview', label: 'Dashboard', icon: 'chart' },
  { tab: 'Projects', label: 'My Projects', icon: 'folder' },
  { tab: 'Saved', label: 'Saved Projects', icon: 'book' },
  { tab: 'Courses', label: 'Courses & Modules', icon: 'code' },
  { tab: 'Account', label: 'Account & Access', icon: 'user' },
];

export default function Student() {
  const router = useRouter();
  const { data: session, isPending, error: sessionError } = authClient.useSession();
  const userId = session?.user.id || '';
  const userEmail = session?.user.email || '';
  const ready = !isPending;

  const [msg, setMsg] = useState('');
  const [state, setState] = useState<State | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [query, setQuery] = useState('');
  const [interest, setInterest] = useState('');
  const [recommend, setRecommend] = useState<{
    items: { id: string; title: string }[];
    explanation?: string;
  } | null>(null);
  const [name, setName] = useState('');
  const [tab, setTab] = useState<Tab>('Account');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState('');
  const [busy, setBusy] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const requestedTab = params.get('tab');
    if (tabs.includes(requestedTab as Tab)) setTab(requestedTab as Tab);
    const target = params.get('project');
    if (target) {
      setSelected(target);
      setQuery(target);
      setTab('Projects');
    }
  }, []);

  useEffect(() => {
    if (sessionError) setMsg('Unable to load your account. Please try again.');
  }, [sessionError]);

  async function api(path: string, data?: unknown) {
    const r = await fetch('/api/' + path, {
      method: data === undefined ? 'GET' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: data === undefined ? undefined : JSON.stringify(data),
      cache: 'no-store',
    });
    const j = await r.json();
    if (!r.ok) throw Error(j.error || 'Request failed');
    return j;
  }

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setMsg('');
    try {
      await fn();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function refresh() {
    const [s, p, c] = await Promise.all([api('student'), api('projects'), api('courses')]);
    setState(s);
    setName(s.profile.displayName || session?.user.name || '');
    setProjects(p);
    setCourses(c);
  }

  useEffect(() => {
    let cancelled = false;
    setState(null);
    setProjects([]);
    setCourses([]);
    setRecommend(null);
    setIsAdmin(false);
    if (userId) {
      fetch('/api/admin/platform', { cache: 'no-store' })
        .then((r) => {
          if (!cancelled && r.ok) setIsAdmin(true);
        })
        .catch(() => {});
      Promise.all([api('student'), api('projects'), api('courses')])
        .then(([s, p, c]) => {
          if (!cancelled) {
            setState(s);
            setName(s.profile.displayName || session?.user.name || '');
            setProjects(p);
            setCourses(c);
            setMsg('');
          }
        })
        .catch((e) => {
          if (!cancelled) setMsg(String(e));
        });
    }
    return () => {
      cancelled = true;
    };
  }, [userId, session?.user.name]);

  const saved = new Set(state?.bookmarks.map((b) => b.projectId) || []);
  const progress = new Map(state?.progress.map((p) => [p.projectId, p.percent]) || []);
  const completed = new Set(state?.lessons.map((l) => l.lessonId) || []);
  const active = projects.filter(
    (p) => (progress.get(p.id) || 0) > 0 && (progress.get(p.id) || 0) < 100
  );
  const projectMap = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);

  const filtered = useMemo(
    () =>
      projects.filter(
        (p) =>
          (tab !== 'Saved' || state?.bookmarks.some((b) => b.projectId === p.id)) &&
          `${p.id} ${p.data.title} ${disciplines[p.discipline] || p.discipline}`
            .toLowerCase()
            .includes(query.toLowerCase().trim())
      ),
    [projects, state, tab, query]
  );

  const totalLessons = courses.reduce((a, c) => a + c.lessons.length, 0);
  const pages = Math.max(1, Math.ceil(filtered.length / 12));

  function changeTab(t: Tab) {
    setTab(t);
    setPage(1);
    setMsg('');
  }

  function ProjectRow({ p }: { p: Project }) {
    const percent = progress.get(p.id) || 0;
    const done = Math.floor(percent / 20);
    return (
      <article className="workspace-project">
        <div>
          <Link href={'/projects/' + p.id}>
            <strong>{p.data.title}</strong>
          </Link>
          <p className="muted">
            {disciplines[p.discipline] || p.discipline} · {p.data.difficulty || 'Project'} ·{' '}
            {percent}% recorded
          </p>
          <div className="progress-track" aria-label={`Progress ${percent}%`}>
            <span style={{ width: percent + '%' }} />
          </div>
        </div>
        <button
          disabled={busy}
          onClick={() =>
            void run(async () => {
              await api('student', { action: 'bookmark', id: p.id, saved: !saved.has(p.id) });
              await refresh();
            })
          }
        >
          {saved.has(p.id) ? 'Remove saved' : 'Save project'}
        </button>
        <button disabled={busy} onClick={() => setSelected(selected === p.id ? '' : p.id)}>
          {selected === p.id ? 'Close milestones' : 'Milestones'}
        </button>
        {selected === p.id && (
          <div className="milestone-list" style={{ flexBasis: '100%' }}>
            <p className="muted">
              Complete the stages in order. Progress is derived from completed stages.
            </p>
            {milestones.map((m, i) => (
              <label key={m} style={{ display: 'block' }}>
                <input
                  type="checkbox"
                  checked={i < done}
                  disabled={busy || i > done}
                  onChange={() =>
                    void run(async () => {
                      const next = i < done ? i : i + 1;
                      await api('student', { action: 'milestone', id: p.id, completed: next });
                      await refresh();
                    })
                  }
                />{' '}
                {m}
              </label>
            ))}
          </div>
        )}
      </article>
    );
  }

  useEffect(() => {
    if (ready && !userId) {
      const target = location.pathname + location.search;
      router.replace('/login?next=' + encodeURIComponent(target));
    }
  }, [ready, userId, router]);

  if (!ready || !userId) {
    return (
      <main className="platform">
        <p>{ready ? 'Redirecting to sign in…' : 'Loading account…'}</p>
      </main>
    );
  }

  const displayName = name.trim() || session?.user.name?.trim() || userEmail.split('@')[0] || 'Student';
  const initials =
    displayName
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'S';
  const shortStudentId = `STU-${userId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 5).toUpperCase() || '00001'}`;

  const currentNav = navItems.find((n) => n.tab === tab) ?? navItems[4];
  const unlockedRows = state?.projectAccess ?? [];

  return (
    <main className="portal-shell">
      <aside className="portal-sidebar" aria-label="Student Portal navigation">
        <div className="portal-brand">
          <span className="portal-brand-icon" aria-hidden="true">
            <Icon name="network" size={20} />
          </span>
          <div>
            <strong>AI Connectra</strong>
            <small>Student Portal</small>
          </div>
        </div>

        <nav className="portal-nav">
          <button
            type="button"
            className={tab === 'Overview' ? 'portal-nav-item active' : 'portal-nav-item'}
            aria-current={tab === 'Overview' ? 'page' : undefined}
            onClick={() => changeTab('Overview')}
          >
            <Icon name="chart" size={17} />
            <span>Dashboard</span>
          </button>
          <button
            type="button"
            className={tab === 'Projects' || tab === 'Saved' ? 'portal-nav-item active' : 'portal-nav-item'}
            aria-current={tab === 'Projects' || tab === 'Saved' ? 'page' : undefined}
            onClick={() => changeTab('Projects')}
          >
            <Icon name="folder" size={17} />
            <span>My Projects</span>
          </button>
          <button
            type="button"
            className={tab === 'Courses' ? 'portal-nav-item active' : 'portal-nav-item'}
            aria-current={tab === 'Courses' ? 'page' : undefined}
            onClick={() => changeTab('Courses')}
          >
            <Icon name="book" size={17} />
            <span>Courses &amp; Modules</span>
          </button>
          <button
            type="button"
            className={tab === 'Account' ? 'portal-nav-item active' : 'portal-nav-item'}
            aria-current={tab === 'Account' ? 'page' : undefined}
            onClick={() => changeTab('Account')}
          >
            <Icon name="user" size={17} />
            <span>Account &amp; Access</span>
          </button>
          <button
            type="button"
            className="portal-nav-item"
            onClick={() => {
              changeTab('Account');
              setTimeout(() => document.getElementById('security-tier')?.scrollIntoView({ behavior: 'smooth' }), 50);
            }}
          >
            <Icon name="database" size={17} />
            <span>Billing &amp; Subscriptions</span>
          </button>
          <button
            type="button"
            className="portal-nav-item"
            onClick={() => {
              changeTab('Account');
              setTimeout(() => document.getElementById('profile-info')?.scrollIntoView({ behavior: 'smooth' }), 50);
            }}
          >
            <Icon name="settings" size={17} />
            <span>Settings</span>
          </button>
          <Link href="/contact" className="portal-nav-item">
            <Icon name="activity" size={17} />
            <span>Help &amp; Support</span>
          </Link>
          {isAdmin && (
            <Link href="/admin" className="portal-nav-item">
              <Icon name="zap" size={17} />
              <span>Admin Panel</span>
            </Link>
          )}
        </nav>

        <div className="portal-sidebar-foot">
          <span className="portal-avatar" aria-hidden="true">
            {initials}
          </span>
          <div className="portal-user-meta">
            <strong>{displayName}</strong>
            <small>{isAdmin ? 'Admin Account' : `Student ID: ${shortStudentId}`}</small>
          </div>
        </div>
      </aside>

      <div className="portal-main">
        <header className="portal-topbar">
          <div className="portal-breadcrumb">
            <button type="button" onClick={() => changeTab('Overview')}>
              Dashboard
            </button>
            <span>/</span>
            <strong>{currentNav.label}</strong>
          </div>

          <div className="portal-topbar-actions">
            <form
              className="portal-search"
              onSubmit={(e) => {
                e.preventDefault();
                setTab('Projects');
              }}
            >
              <Icon name="search" size={15} />
              <input
                type="search"
                aria-label="Search projects"
                placeholder="Search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (tab !== 'Projects' && tab !== 'Saved') setTab('Projects');
                }}
              />
            </form>
            <button
              type="button"
              className="portal-user-pill"
              onClick={() => changeTab('Account')}
            >
              <span className="portal-avatar small" aria-hidden="true">
                {initials}
                <i className="portal-online-dot" />
              </span>
              <span>{displayName}</span>
            </button>
          </div>
        </header>

        {msg && (
          <p role="status" className="notice">
            {msg}
          </p>
        )}

        {!state ? (
          <section className="portal-card">
            <h2>Workspace data</h2>
            <p className="muted">Account signed in. Workspace data is loading or unavailable.</p>
            <div className="actions">
              <button className="button primary small" disabled={busy} onClick={() => void run(refresh)}>
                Retry
              </button>
              <button
                className="button secondary small"
                onClick={() =>
                  void run(async () => {
                    const { error } = await authClient.signOut();
                    if (error) throw Error(error.message || 'Sign out failed');
                  })
                }
              >
                Sign out
              </button>
            </div>
          </section>
        ) : (
          <div className="portal-content">
            {tab === 'Account' && (
              <>
                <div className="portal-page-head">
                  <h1>Account &amp; Project Access</h1>
                  <p>Manage your personal profile, project permissions, and security settings.</p>
                </div>

                <section className="portal-card" id="profile-info">
                  <div className="portal-card-head">
                    <h2>Profile Information</h2>
                    <p>Update your account display name and email address.</p>
                  </div>
                  <div className="portal-form-grid">
                    <label className="portal-field">
                      <span>Display Name</span>
                      <input
                        value={name}
                        maxLength={80}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </label>
                    <label className="portal-field">
                      <span>Email</span>
                      <input className="portal-input-locked" value={userEmail} disabled readOnly />
                    </label>
                  </div>
                  <div className="portal-card-actions end">
                    <button
                      type="button"
                      className="portal-btn-emerald"
                      disabled={busy || !name.trim()}
                      onClick={() =>
                        void run(async () => {
                          await api('student', { action: 'profile', name });
                          await refresh();
                          setMsg('Profile updated.');
                        })
                      }
                    >
                      Save Changes
                    </button>
                  </div>
                </section>

                <section className="portal-card">
                  <div className="portal-card-head">
                    <h2>Unlocked Project Access</h2>
                    <p>Projects and laboratory modules you currently have permission to access.</p>
                  </div>

                  {unlockedRows.length ? (
                    <div className="portal-table-wrap">
                      <table className="portal-table">
                        <thead>
                          <tr>
                            <th>PROJECT CODE</th>
                            <th>STATUS</th>
                            <th>PAYMENT METHOD</th>
                            <th>ACCESS TYPE</th>
                            <th aria-label="View project" />
                          </tr>
                        </thead>
                        <tbody>
                          {unlockedRows.map((row) => {
                            const proj = projectMap.get(row.projectId);
                            return (
                              <tr key={row.projectId}>
                                <td>
                                  <strong>{row.projectId.toUpperCase()}</strong>
                                  <span>{proj?.data.title ?? 'Project Module'}</span>
                                </td>
                                <td>
                                  <span className="status-pill unlocked">● Unlocked</span>
                                </td>
                                <td>{row.note || 'Admin granted'}</td>
                                <td>Full Access</td>
                                <td className="right">
                                  <Link href={'/projects/' + row.projectId} className="portal-table-link">
                                    View Project <Icon name="arrow" size={14} />
                                  </Link>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="portal-empty-box">
                      <p>
                        The first project in every discipline is free. Unlock additional projects
                        to see them listed here.
                      </p>
                      <Link href="/projects" className="button secondary small">
                        Browse projects
                      </Link>
                    </div>
                  )}
                </section>

                <section className="portal-card" id="security-tier">
                  <div className="portal-security-row">
                    <div>
                      <h2>Account Security &amp; Subscription</h2>
                      <p className="muted">
                        Manage your login credentials, password security, and active student tier.
                      </p>
                      <p className="portal-tier-meta">
                        <span className="portal-tier-item">
                          <Icon name="settings" size={14} /> Current Tier:{' '}
                          <strong>
                            {state.subscription?.status
                              ? `Subscription (${state.subscription.status})`
                              : 'Free + Per-Project Access'}
                          </strong>
                        </span>
                        <span className="portal-tier-item">
                          <Icon name="clock" size={14} /> Status: <strong>Signed in</strong>
                        </span>
                        {state.subscription || state.billingEnabled ? (
                          <button
                            type="button"
                            className="portal-inline-link"
                            disabled={busy}
                            onClick={() =>
                              void run(async () => {
                                if(!state.subscription){location.assign('/projects');return;}
                                const j = await api('billing/portal',{});
                                const u = new URL(j.url);
                                if (u.protocol !== 'https:') throw Error('Invalid payment URL');
                                location.assign(u.href);
                              })
                            }
                          >
                            {state.subscription ? 'Manage subscription' : 'Browse projects'}
                          </button>
                        ) : null}
                      </p>
                    </div>

                    <div className="portal-security-actions">
                      <button
                        type="button"
                        className="button secondary small"
                        disabled={busy}
                        onClick={() =>
                          void run(async () => {
                            const { error } = await authClient.signOut();
                            if (error) throw Error(error.message || 'Sign out failed');
                          })
                        }
                      >
                        Sign out
                      </button>
                      <button
                        type="button"
                        className="button secondary small"
                        disabled={busy || !userEmail}
                        onClick={() =>
                          void run(async () => {
                            const { error } = await authClient.requestPasswordReset({
                              email: userEmail,
                              redirectTo: location.origin + '/reset-password',
                            });
                            if (error) throw Error(error.message || 'Unable to send reset email');
                            setMsg('Password reset instructions sent to ' + userEmail + '.');
                          })
                        }
                      >
                        Change Password
                      </button>
                    </div>
                  </div>
                </section>
              </>
            )}

            {tab === 'Overview' && (
              <>
                <div className="portal-page-head">
                  <h1>Welcome back, {displayName}</h1>
                  <GoogleAccess/>
                  <Link className="button secondary" href="/research-lab">My Research Lab</Link>
                  <p>Track project milestones, saved research ideas, and course progress.</p>
                </div>

                <div className="platform-stats">
                  {[
                    [saved.size, 'Saved projects'],
                    [active.length, 'Active projects'],
                    [completed.size, 'Completed lessons'],
                    [unlockedRows.length, 'Unlocked projects'],
                  ].map(([v, t]) => (
                    <article key={String(t)}>
                      <strong>{v}</strong>
                      <p>{t}</p>
                    </article>
                  ))}
                </div>

                <section className="portal-card">
                  <h2>Continue learning</h2>
                  <p className="muted">
                    {completed.size} of {totalLessons} published lessons completed (self-reported).
                  </p>
                  <div className="progress-track">
                    <span
                      style={{
                        width: (totalLessons ? (completed.size / totalLessons) * 100 : 0) + '%',
                      }}
                    />
                  </div>
                  <div className="actions" style={{ marginTop: 14 }}>
                    <button
                      type="button"
                      className="button primary small"
                      onClick={() => changeTab('Courses')}
                    >
                      Browse courses
                    </button>
                    <Link href="/academy" className="button secondary small">
                      Open Academy pathway
                    </Link>
                  </div>
                </section>

                <section className="portal-card">
                  <h2>Active projects</h2>
                  {active.length ? (
                    active.slice(0, 5).map((p) => <ProjectRow p={p} key={p.id} />)
                  ) : (
                    <p className="muted">Choose a project and begin the first milestone.</p>
                  )}
                  <button
                    type="button"
                    className="button secondary small"
                    style={{ marginTop: 12 }}
                    onClick={() => changeTab('Projects')}
                  >
                    Find a project
                  </button>
                </section>

                <section className="portal-card">
                  <h2>Project recommendations</h2>
                  <div className="portal-form-grid">
                    <label className="portal-field">
                      <span>Your interests or skills</span>
                      <input
                        value={interest}
                        onChange={(e) => setInterest(e.target.value)}
                        maxLength={500}
                        placeholder="e.g. time-series, civil engineering"
                      />
                    </label>
                  </div>
                  <button
                    type="button"
                    className="portal-btn-emerald"
                    style={{ marginTop: 12 }}
                    disabled={busy || !interest.trim()}
                    onClick={() =>
                      void run(async () => setRecommend(await api('recommend', { interest })))
                    }
                  >
                    Recommend
                  </button>
                  {recommend?.items.map((p) => (
                    <p key={p.id} style={{ marginTop: 10 }}>
                      <Link href={'/projects/' + p.id}>{p.title}</Link>
                    </p>
                  ))}
                  {recommend?.explanation && (
                    <p style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>{recommend.explanation}</p>
                  )}
                </section>
              </>
            )}

            {(tab === 'Projects' || tab === 'Saved') && (
              <section className="portal-card">
                <div className="portal-card-head">
                  <h2>{tab === 'Saved' ? 'Saved projects' : 'Project milestones'}</h2>
                  <p>{filtered.length} matching results</p>
                </div>
                {filtered.slice((Math.min(page, pages) - 1) * 12, Math.min(page, pages) * 12).map(
                  (p) => (
                    <ProjectRow key={p.id} p={p} />
                  )
                )}
                {!filtered.length && <p className="muted">No matching projects.</p>}
                <div className="pagination">
                  <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                    Previous
                  </button>
                  <span>
                    Page {Math.min(page, pages)} of {pages}
                  </span>
                  <button disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>
                    Next
                  </button>
                </div>
              </section>
            )}

            {tab === 'Courses' && (
              <section className="portal-card">
                <div className="portal-card-head">
                  <h2>Published courses</h2>
                  <p>Track your progress across published AI Connectra modules.</p>
                </div>
                {!courses.length && (
                  <p className="muted">
                    No instructor-managed courses are currently published.{' '}
                    <Link href="/academy">Explore open Academy lessons.</Link>
                  </p>
                )}
                {courses.map((c) => (
                  <article key={c.id} style={{ marginTop: 16 }}>
                    <span className="tag">{c.premium ? 'Premium' : 'Free'}</span>
                    <h3>{c.title}</h3>
                    <p className="muted">{c.description}</p>
                    {c.lessons.map((l) => (
                      <details className="guide-section" key={l.id}>
                        <summary>
                          {completed.has(l.id) ? 'Completed — ' : ''}
                          {l.title}
                        </summary>
                        <p style={{ whiteSpace: 'pre-wrap' }}>
                          {l.body ?? 'Premium subscription required'}
                        </p>
                        {l.body !== null && (
                          <button
                            className="button secondary small"
                            disabled={busy || completed.has(l.id)}
                            onClick={() =>
                              void run(async () => {
                                await api('student', { action: 'lesson', id: l.id });
                                await refresh();
                              })
                            }
                          >
                            {completed.has(l.id) ? 'Completed' : 'Mark completed'}
                          </button>
                        )}
                      </details>
                    ))}
                  </article>
                ))}
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
