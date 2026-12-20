import { auth } from '@/lib/better-auth';
import { db } from '@/lib/db';

export function isFreeProject(project: {
  position: number;
  data?: Record<string, unknown>;
}): boolean {
  return project.position === 0 || project.data?.free === true;
}

export function isAdminUser(userId?: string | null): boolean {
  if (!userId) return false;
  return Boolean(
    process.env.ADMIN_USER_IDS?.split(',')
      .map((x) => x.trim())
      .filter(Boolean)
      .includes(userId),
  );
}

export async function getSessionUser(headers: Headers) {
  try {
    const session = await auth.api.getSession({ headers });
    return session?.user ?? null;
  } catch {
    return null;
  }
}

export async function hasPaidSubscription(
  userId?: string | null,
  projectId?: string | null,
): Promise<boolean> {
  if (!userId || !projectId) return false;
  try {
    const sub = await db.subscription.findFirst({
      where: { userId, projectId, status: { in: ['active', 'trialing'] } },
      select: { userId: true },
    });
    return Boolean(sub);
  } catch {
    return false;
  }
}

export async function hasManualProjectAccess(
  userId?: string | null,
  projectId?: string | null,
): Promise<boolean> {
  if (!userId || !projectId) return false;
  try {
    const rows = await db.$queryRaw<{ userId: string }[]>`
      SELECT "userId" FROM "ProjectAccess"
      WHERE "userId" = ${userId} AND "projectId" = ${projectId}
      LIMIT 1
    `;
    return rows.length > 0;
  } catch {
    return false;
  }
}

export async function hasProjectAccess(
  project: { id?: string; position: number; data?: Record<string, unknown> },
  userId?: string | null,
): Promise<boolean> {
  if (isFreeProject(project)) return true;
  if (!userId) return false;
  if (isAdminUser(userId)) return true;
  if (await hasManualProjectAccess(userId, project.id)) return true;
  return hasPaidSubscription(userId, project.id);
}

export async function isEnrolledInProject(
  projectId?: string | null,
  userId?: string | null,
): Promise<boolean> {
  if (!projectId || !userId) return false;
  if (await hasManualProjectAccess(userId, projectId)) return true;
  try {
    const [progressRow, labRows] = await Promise.all([
      db.progress
        .findUnique({
          where: { userId_projectId: { userId, projectId } },
          select: { projectId: true },
        })
        .catch(() => null),
      db
        .$queryRaw<{ project: string }[]>`
          SELECT "project" FROM "LabWorkspace"
          WHERE "owner" = ${userId} AND "project" = ${projectId}
          LIMIT 1
        `
        .catch(() => []),
    ]);
    return Boolean(progressRow || labRows.length > 0);
  } catch {
    return false;
  }
}

export async function hasResearchLabAccess(
  project: { id?: string; position: number; data?: Record<string, unknown> },
  userId?: string | null,
): Promise<boolean> {
  if (!userId || !project.id) return false;
  if (isAdminUser(userId)) return true;
  if (project.id === 'churn-lab') return true;
  if (!(await hasProjectAccess(project, userId))) return false;
  return isEnrolledInProject(project.id, userId);
}

export async function getEnrolledProjectIds(
  userId?: string | null,
): Promise<Set<string>> {
  const ids = new Set<string>();
  if (!userId) return ids;
  const [progressRows, accessRows, labRows] = await Promise.all([
    db.progress
      .findMany({ where: { userId }, select: { projectId: true } })
      .catch(() => []),
    db
      .$queryRaw<{ projectId: string }[]>`
        SELECT "projectId" FROM "ProjectAccess" WHERE "userId" = ${userId}
      `
      .catch(() => []),
    db
      .$queryRaw<{ project: string }[]>`
        SELECT "project" FROM "LabWorkspace" WHERE "owner" = ${userId}
      `
      .catch(() => []),
  ]);
  for (const r of progressRows) ids.add(r.projectId);
  for (const r of accessRows) ids.add(r.projectId);
  for (const r of labRows) ids.add(r.project);
  return ids;
}
