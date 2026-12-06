import { notFound } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/lib/db';
import { getCatalog } from '@/lib/catalog';
import { CoursePlayer } from '@/components/course-player';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }> };

export default async function CourseDetailPage({ params }: Props) {
  const { id } = await params;

  if (
    process.env.CATALOG_PREVIEW === '1' &&
    process.env.NODE_ENV !== 'production'
  ) {
    return (
      <main className="wrap section">
        <div className="plain-card">
          <h1>Course preview unavailable</h1>
          <p>
            Courses are managed in PostgreSQL. Disable{' '}
            <code>CATALOG_PREVIEW=1</code> in <code>.env.local</code> to view
            published courses.
          </p>
          <Link href="/courses" className="button primary small">
            Back to Courses
          </Link>
        </div>
      </main>
    );
  }

  const course = await db.course
    .findFirst({
      where: { id, published: true },
      include: { lessons: { orderBy: { position: 'asc' } } },
    })
    .catch(() => null);

  if (!course) notFound();

  // Never leak premium lesson bodies from unauthenticated SSR
  const initialCourse = {
    id: course.id,
    title: course.title,
    description: course.description,
    premium: course.premium,
    lessons: course.lessons.map((l) => ({
      id: l.id,
      title: l.title,
      body: course.premium ? null : l.body,
      position: l.position,
    })),
  };

  const { rows } = await getCatalog().catch(() => ({ rows: [] }));
  const linkedProjects = rows.slice(0, 3).map((p) => ({
    id: p.id,
    discipline: p.discipline,
    title: p.data.title,
    difficulty: p.data.difficulty,
  }));

  return (
    <CoursePlayer
      initialCourse={initialCourse}
      linkedProjects={linkedProjects}
    />
  );
}
