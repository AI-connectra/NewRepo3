import Link from 'next/link';
import { db } from '@/lib/db';
import { Icon } from '@/components/icon';
import CourseCatalog from './catalog';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Courses | AI Connectra' };

export default async function Courses() {
  const courses =
    process.env.CATALOG_PREVIEW === '1' && process.env.NODE_ENV !== 'production'
      ? []
      : await db.course
          .findMany({
            where: { published: true },
            include: {
              lessons: {
                select: { id: true, title: true },
                orderBy: { position: 'asc' },
              },
            },
          })
          .catch(() => null);

  const courseCount = courses ? courses.length : 0;

  return (
    <main className="wrap section">
      <div className="page-intro intro-split">
        <div>
          <span className="eyebrow">AI Academy</span>
          <h1>Published learning courses</h1>
          <p>
            Explore the open six-stage pathway or discover published
            instructor-managed courses. Premium access is controlled by the
            actual subscription status, not by a promotional button.
          </p>
          <div className="actions">
            <Link href="/academy" className="button primary">
              Open free pathway
            </Link>
            <Link href="/student" className="button secondary">
              Student workspace
            </Link>
          </div>
        </div>

        <aside className="intro-snapshot" aria-label="Course access summary">
          <h3>Course Access Overview</h3>
          <div className="course-overview-list">
            <div className="course-overview-row">
              <span className="overview-icon-box violet" aria-hidden="true">
                <Icon name="book" size={18} />
              </span>
              <div className="overview-row-text">
                <strong>Structured Courses</strong>
                <span>
                  {courses === null
                    ? 'Structured AI engineering tracks'
                    : `${courseCount} published AI engineering track${courseCount === 1 ? '' : 's'}`}
                </span>
              </div>
              <span className="mint-pill">Active</span>
            </div>

            <div className="course-overview-row">
              <span className="overview-icon-box violet" aria-hidden="true">
                <Icon name="settings" size={18} />
              </span>
              <div className="overview-row-text">
                <strong>Free &amp; Subscription Tiers</strong>
                <span>Flexible access for learners</span>
              </div>
              <span className="mint-pill">Enabled</span>
            </div>

            <div className="course-overview-row">
              <span className="overview-icon-box emerald" aria-hidden="true">
                <Icon name="activity" size={18} />
              </span>
              <div className="overview-row-text">
                <strong>Lesson Progress Sync</strong>
                <span>Saved across your account</span>
              </div>
              <span className="mint-pill">Synced</span>
            </div>
          </div>
        </aside>
      </div>

      {courses === null ? (
        <p className="notice">The course catalog is temporarily unavailable.</p>
      ) : courses.length === 0 ? (
        <div className="plain-card">
          <h2>No published courses yet</h2>
          <p>
            The open learning pathway remains available. Paid enrollment is not
            offered until a course is published and billing is configured.
          </p>
          <Link href="/academy">Explore the Academy</Link>
        </div>
      ) : (
        <CourseCatalog courses={courses} />
      )}

      <section className="plain-card" style={{ marginTop: 28 }}>
        <h2>Transparent access</h2>
        <p style={{ marginBottom: 0 }}>
          Any premium subscription must show the actual price, billing interval,
          currency and cancellation details in checkout. See{' '}
          <Link href="/about#access">access information</Link>.
        </p>
      </section>
    </main>
  );
}
