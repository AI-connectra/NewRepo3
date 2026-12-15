import Builder from './builder';
import { getCatalog } from '@/lib/catalog';
import { demo } from '@/lib/lab-demo';
import { db } from '@/lib/db';
import { headers } from 'next/headers';
import { getSessionUser, isAdminUser } from '@/lib/access';
import { assignments } from '@/lib/lab-access';
import { notFound } from 'next/navigation';
import Feedback from './feedback';
export default async function Review() {
  const user = await getSessionUser(await headers());
  if (!user || (!isAdminUser(user.id) && !assignments(user.id).length))
    notFound();
  const projects = [demo, ...(await getCatalog()).rows]
    .filter((p) => isAdminUser(user.id) || assignments(user.id).includes(p.id))
    .map((p) => ({ id: p.id, title: p.data.title }));
  const queue = await db.labSubmission.findMany({
    where: {
      project: isAdminUser(user.id) ? undefined : { in: assignments(user.id) },
      owner: { not: user.id },
    },
    orderBy: { createdAt: 'desc' },
  });
  return (
    <main className="wrap lab">
      <a href="/research-lab">← Research Lab</a>
      <h1>Teaching & review</h1>
      {projects.length > 0 && <Builder projects={projects} />}
      <h2>Submitted sections</h2>
      <p>
        {queue.filter((q) => !q.feedback).length} awaiting feedback ·{' '}
        {queue.length} submitted
      </p>
      {queue.map((q) => (
        <details key={q.id}>
          <summary>
            {q.project} · {q.section} · {q.owner} ·{' '}
            {q.createdAt.toISOString().slice(0, 10)} ·{' '}
            {q.approved ? 'Approved' : q.feedback ? 'Reviewed' : 'New'}
          </summary>
          <pre>{q.draft}</pre>
          <Feedback
            id={q.id}
            project={q.project}
            feedback={q.feedback || ''}
            approved={q.approved}
          />
        </details>
      ))}
    </main>
  );
}
