import { getCatalog } from '@/lib/catalog';
import { headers } from 'next/headers';
import {
  getSessionUser,
  isFreeProject,
  isAdminUser,
  getEnrolledProjectIds,
} from '@/lib/access';
import { assignments } from '@/lib/lab-access';
import { db } from '@/lib/db';
import { demo } from '@/lib/lab-demo';
import { validState } from '@/lib/lab';
import Explore from './explore';
import Link from 'next/link';
import { getGuide } from '@/lib/guide';
import { getPractice } from '@/lib/practice';
export default async function Lab() {
  const user = await getSessionUser(await headers());
  const catalog = await getCatalog();
  const [saved, enrolledIds] = user
    ? await Promise.all([
        db
          .$queryRaw<{ project: string; state: unknown }[]>`
            SELECT "project", "state" FROM "LabWorkspace"
            WHERE "owner" = ${user.id}
            ORDER BY "updatedAt" DESC
          `
          .catch(() => []),
        getEnrolledProjectIds(user.id),
      ])
    : [[], new Set<string>()];
  const isAdmin = Boolean(user && isAdminUser(user.id));
  const rows = [demo, ...catalog.rows].map((p) => {
    const w = saved.find((r) => r.project === p.id);
    const enrolled = Boolean(
      user && (isAdmin || p.id === demo.id || enrolledIds.has(p.id)),
    );
    return {
      id: p.id,
      title: p.data.title,
      domain: p.discipline,
      level: p.data.difficulty,
      duration: p.data.duration,
      summary: p.data.summary,
      free: isFreeProject(p),
      enrolled,
      method: getGuide(p.data.guide)?.method,
      dataset:
        getPractice(p.data.practice)?.kind ||
        getGuide(p.data.guide)?.dataset_status,
      count: w && validState(w.state) ? w.state.done.length : -1,
    };
  });
  return (
    <main className="wrap lab">
      <div className="actions">
        <span className="eyebrow">AI Connectra Research Lab</span>
        {user && (isAdminUser(user.id) || assignments(user.id).length > 0) && (
          <Link href="/research-lab/review">Review submissions →</Link>
        )}
      </div>
      <h1>Explore Research Projects</h1>
      <p>
        Choose a question, run a notebook and write your thesis one section at a
        time.
      </p>
      {catalog.error && (
        <p role="alert">
          The catalog is unavailable. The churn demonstration remains listed.
        </p>
      )}
      <Explore rows={rows} />
    </main>
  );
}
