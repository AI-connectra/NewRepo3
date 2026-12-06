'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { authClient } from '@/lib/auth-client';
import { Icon } from '@/components/icon';
import { disciplines } from '@/lib/taxonomy';

export type CourseLesson = {
  id: string;
  title: string;
  body: string | null;
  position: number;
};

export type CourseDetail = {
  id: string;
  title: string;
  description: string;
  premium: boolean;
  lessons: CourseLesson[];
};

export type LinkedProject = {
  id: string;
  discipline: string;
  title: string;
  difficulty?: string;
};

export function CoursePlayer({
  initialCourse,
  linkedProjects,
}: {
  initialCourse: CourseDetail;
  linkedProjects: LinkedProject[];
}) {
  const { data: session } = authClient.useSession();
  const userId = session?.user.id || '';

  const [course, setCourse] = useState<CourseDetail>(initialCourse);
  const [activeIdx, setActiveIdx] = useState(0);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [quizChecked, setQuizChecked] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const storageKey = `connectra-course-${initialCourse.id}`;

  // Load local progress fallback
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          completed?: string[];
          quiz?: Record<string, boolean>;
        };
        if (Array.isArray(parsed.completed)) setCompletedIds(parsed.completed);
        if (parsed.quiz) setQuizChecked(parsed.quiz);
      }
    } catch {
      // Ignore storage errors
    }
  }, [storageKey]);

  // If signed in, fetch authorized lesson bodies + recorded server progress
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    Promise.all([
      fetch('/api/courses', { cache: 'no-store' }).then((r) =>
        r.ok ? r.json() : null,
      ),
      fetch('/api/student', { cache: 'no-store' }).then((r) =>
        r.ok ? r.json() : null,
      ),
    ])
      .then(([coursesJson, studentJson]) => {
        if (cancelled) return;
        if (Array.isArray(coursesJson)) {
          const found = coursesJson.find(
            (c: CourseDetail) => c.id === initialCourse.id,
          );
          if (found) setCourse(found);
        }
        if (studentJson && Array.isArray(studentJson.lessons)) {
          const serverIds = studentJson.lessons.map(
            (l: { lessonId: string }) => l.lessonId,
          );
          setCompletedIds((prev) =>
            Array.from(new Set([...prev, ...serverIds])),
          );
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [userId, initialCourse.id]);

  const lessons = course.lessons;
  const activeLesson = lessons[activeIdx];
  const completedCount = lessons.filter((l) =>
    completedIds.includes(l.id),
  ).length;
  const progressPct = lessons.length
    ? Math.round((completedCount / lessons.length) * 100)
    : 0;

  async function markCompleted(lessonId: string) {
    setBusy(true);
    setMsg('');
    try {
      if (userId) {
        const r = await fetch('/api/student', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'lesson', id: lessonId }),
        });
        if (!r.ok) {
          const j = await r.json().catch(() => null);
          throw Error(j?.error || 'Could not record completion');
        }
      }
      const next = Array.from(new Set([...completedIds, lessonId]));
      setCompletedIds(next);
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({ completed: next, quiz: quizChecked }),
        );
      } catch {}
      setMsg('Lesson marked completed.');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  function toggleQuiz(lessonId: string) {
    const nextQuiz = { ...quizChecked, [lessonId]: !quizChecked[lessonId] };
    setQuizChecked(nextQuiz);
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ completed: completedIds, quiz: nextQuiz }),
      );
    } catch {}
  }

  return (
    <main className="wrap section project-portal">
      {/* SECTION 1: Course Hero & Progress */}
      <div className="page-intro" style={{ paddingTop: 18, paddingBottom: 22 }}>
        <p className="breadcrumb">
          <Link href="/courses">Courses</Link>
          <span>/</span>
          <span>{course.title}</span>
        </p>

        <div className="intro-top-row">
          <div className="project-tags">
            <span className="tag tag-solid-teal">
              {course.premium ? 'Premium subscription' : 'Free Course'}
            </span>
            <span className="tag">{lessons.length} Lessons</span>
            <span className="tag">
              {completedCount}/{lessons.length} Completed
            </span>
          </div>
          <Link className="button secondary small" href="/student?tab=Courses">
            Open in Student Workspace
          </Link>
        </div>

        <h1 style={{ marginBottom: 10 }}>{course.title}</h1>
        <p style={{ marginBottom: 16 }}>{course.description}</p>

        <div className="progress-inline" style={{ maxWidth: 460 }}>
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
      </div>

      {msg && (
        <p role="status" className="notice">
          {msg}
        </p>
      )}

      <div className="course-player-grid">
        {/* SECTION 2: Curriculum & Lessons Sidebar */}
        <aside className="plain-card detail-nav" style={{ padding: 20 }}>
          <h3 style={{ marginBottom: 10 }}>Curriculum</h3>
          {lessons.length === 0 ? (
            <p className="muted">No lessons published yet.</p>
          ) : (
            <div className="curriculum-list" role="tablist" aria-label="Course lessons">
              {lessons.map((l, idx) => {
                const isDone = completedIds.includes(l.id);
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={l.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={
                      isActive ? 'curriculum-item active' : 'curriculum-item'
                    }
                    onClick={() => {
                      setActiveIdx(idx);
                      setMsg('');
                    }}
                  >
                    <span className={isDone ? 'curriculum-dot done' : 'curriculum-dot'}>
                      {isDone ? <Icon name="check" size={12} /> : idx + 1}
                    </span>
                    <span className="curriculum-title">{l.title}</span>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* MAIN WORKSPACE */}
        <div style={{ display: 'grid', gap: 20 }}>
          {/* SECTION 3: Lesson Content */}
          <section className="plain-card detail-section card-teal-accent">
            {activeLesson ? (
              <>
                <span className="eyebrow">
                  Lesson {activeIdx + 1} of {lessons.length}
                </span>
                <h2 style={{ marginTop: 6 }}>{activeLesson.title}</h2>

                {activeLesson.body !== null ? (
                  <>
                    <div
                      style={{
                        whiteSpace: 'pre-wrap',
                        lineHeight: 1.75,
                        marginBottom: 20,
                      }}
                    >
                      {activeLesson.body}
                    </div>
                    <div className="actions" style={{ flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="button primary"
                        disabled={
                          busy || completedIds.includes(activeLesson.id)
                        }
                        onClick={() => void markCompleted(activeLesson.id)}
                      >
                        {completedIds.includes(activeLesson.id)
                          ? 'Completed ✓'
                          : 'Mark Lesson Completed'}
                      </button>
                      {activeIdx > 0 && (
                        <button
                          type="button"
                          className="button secondary"
                          onClick={() => setActiveIdx((i) => i - 1)}
                        >
                          ← Previous Lesson
                        </button>
                      )}
                      {activeIdx < lessons.length - 1 && (
                        <button
                          type="button"
                          className="button secondary"
                          onClick={() => setActiveIdx((i) => i + 1)}
                        >
                          Next Lesson →
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="notice">
                    <p style={{ marginBottom: 10 }}>
                      This lesson belongs to a{' '}
                      <strong>Premium subscription</strong> course. Sign in with
                      an active subscription to unlock the full material.
                    </p>
                    <Link className="button primary small" href="/student?tab=Account">
                      Sign in / Manage Subscription
                    </Link>
                  </div>
                )}
              </>
            ) : (
              <p className="muted">Select a lesson from the curriculum.</p>
            )}
          </section>

          {/* SECTION 4: Hands-On Notebook Lab */}
          <section className="plain-card detail-section">
            <h2>Hands-On Notebook Lab</h2>
            <p className="muted">
              Practice the concepts from this course using AI Connectra’s offline
              Jupyter notebooks and starter CSV fixtures.
            </p>
            <div className="actions" style={{ flexWrap: 'wrap' }}>
              <Link className="button secondary small" href="/resources#notebooks">
                Browse Starter Notebooks
              </Link>
              <Link className="button secondary small" href="/academy">
                Open 6-Stage Academy Labs
              </Link>
            </div>
          </section>

          {/* SECTION 5: Self-Check Quiz */}
          {activeLesson && (
            <section className="plain-card detail-section">
              <h2>Self-Check Readiness</h2>
              <p className="muted">
                Verify your understanding of{' '}
                <strong>{activeLesson.title}</strong> before moving on:
              </p>
              <label
                className={
                  quizChecked[activeLesson.id]
                    ? 'checklist-item checked'
                    : 'checklist-item'
                }
              >
                <input
                  type="checkbox"
                  checked={Boolean(quizChecked[activeLesson.id])}
                  onChange={() => toggleQuiz(activeLesson.id)}
                />
                <span className="checklist-text">
                  I can explain the core concept of this lesson, reproduce any
                  example steps, and apply them on an independent evaluation
                  split.
                </span>
              </label>
            </section>
          )}

          {/* SECTION 6: Linked Capstone Projects */}
          <section className="plain-card detail-section">
            <h2>Linked Capstone Projects</h2>
            <p className="muted">
              Apply what you learned in this course to an end-to-end capstone
              project:
            </p>
            {linkedProjects.length > 0 ? (
              <div className="card-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
                {linkedProjects.map((p) => (
                  <article className="project-card" key={p.id}>
                    <span className="eyebrow">
                      {disciplines[p.discipline] || p.discipline}
                    </span>
                    <h3 style={{ fontSize: '1.05rem' }}>
                      <Link href={'/projects/' + p.id}>{p.title}</Link>
                    </h3>
                    <div className="card-end">
                      <span className="tag">{p.difficulty || 'Capstone'}</span>
                      <Link href={'/projects/' + p.id}>
                        Open <Icon name="arrow" size={14} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <Link href="/projects" className="text-link">
                Explore all 260 capstone projects <Icon name="arrow" size={15} />
              </Link>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
