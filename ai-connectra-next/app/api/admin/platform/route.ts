import { admin } from '@/lib/auth';
import { db } from '@/lib/db';
import { body, fail, text } from '@/lib/http';

type ProjectAccessRow = {
  userId: string;
  projectId: string;
  note: string;
  grantedBy: string;
  createdAt: Date;
  email: string | null;
  name: string | null;
};

export async function GET(req: Request) {
  if (!(await admin(req))) return fail('Forbidden', 403);
  const [
    courses,
    students,
    subscriptions,
    bookmarks,
    progress,
    progressList,
    projects,
    events,
    settings,
    aiUsage,
    reviews,
    reviewsCount,
    projectAccess,
  ] = await Promise.all([
    db.course.findMany({ include: { lessons: { orderBy: { position: 'asc' } } } }),
    db.profile.findMany({ take: 200, orderBy: { createdAt: 'desc' } }),
    db.subscription.findMany({ take: 200 }),
    db.bookmark.count(),
    db.progress.count(),
    db.progress.findMany({ take: 200, orderBy: { updatedAt: 'desc' } }),
    db.project.count(),
    db.analyticsEvent.groupBy({
      by: ['kind'],
      _count: true,
      where: { createdAt: { gte: new Date(Date.now() - 30 * 86400000) } },
    }),
    db.siteSetting.findMany(),
    db.aiUsage.findMany({ orderBy: { id: 'asc' } }),
    db.projectReview.findMany({
      take: 20,
      orderBy: { createdAt: 'desc' },
      select: { projectId: true, role: true, note: true, createdAt: true },
    }),
    db.projectReview.count(),
    db.$queryRaw<ProjectAccessRow[]>`
      SELECT pa."userId", pa."projectId", pa."note", pa."grantedBy", pa."createdAt",
             u."email", u."name"
      FROM "ProjectAccess" pa
      LEFT JOIN "user" u ON u."id" = pa."userId"
      ORDER BY pa."createdAt" DESC
      LIMIT 200
    `.catch(() => []),
  ]);

  return Response.json({
    courses,
    students,
    subscriptions,
    bookmarks,
    progress,
    progressList,
    projects,
    events,
    settings,
    aiUsage,
    reviews,
    reviewsCount,
    projectAccess,
    status: {
      billingEnabled: process.env.BILLING_ENABLED === '1',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      openaiConfigured: Boolean(process.env.OPENAI_API_KEY),
      supportEmailConfigured: Boolean(process.env.SUPPORT_EMAIL),
    },
  });
}

export async function POST(req: Request) {
  const session = await admin(req);
  if (!session) return fail('Forbidden', 403);
  try {
    const x = await body(req);
    if (
      x.action === 'grantProject' &&
      text(x.email, 200) &&
      text(x.projectId, 100)
    ) {
      const email = x.email.trim().toLowerCase();
      const projectId = x.projectId.trim();
      const note = typeof x.note === 'string' ? x.note.trim().slice(0, 300) : '';
      const user = await db.user.findUnique({
        where: { email },
        select: { id: true, email: true },
      });
      if (!user) return fail('No registered user found with that email.', 404);
      const proj = await db.project.findFirst({
        where: { id: projectId },
        select: { id: true },
      });
      if (!proj) return fail('Unknown project ID.', 404);
      await db.$executeRaw`
        INSERT INTO "ProjectAccess" ("userId", "projectId", "note", "grantedBy", "createdAt")
        VALUES (${user.id}, ${proj.id}, ${note}, ${session.user.id}, NOW())
        ON CONFLICT ("userId", "projectId")
        DO UPDATE SET "note" = ${note}, "grantedBy" = ${session.user.id}
      `;
      return Response.json({ ok: true, userId: user.id, projectId: proj.id });
    }
    if (
      x.action === 'revokeProject' &&
      text(x.userId, 100) &&
      text(x.projectId, 100)
    ) {
      await db.$executeRaw`
        DELETE FROM "ProjectAccess"
        WHERE "userId" = ${x.userId} AND "projectId" = ${x.projectId}
      `;
      return Response.json({ ok: true });
    }
    if (
      x.action === 'course' &&
      text(x.title, 180) &&
      text(x.description, 4000) &&
      typeof x.published === 'boolean' &&
      typeof x.premium === 'boolean'
    ) {
      const data = {
        title: x.title,
        description: x.description,
        published: x.published,
        premium: x.premium,
      };
      return Response.json(
        x.id
          ? await db.course.update({ where: { id: x.id }, data })
          : await db.course.create({ data }),
      );
    }
    if (
      x.action === 'lesson' &&
      text(x.courseId, 100) &&
      text(x.title, 180) &&
      text(x.body, 30000) &&
      Number.isInteger(x.position) &&
      x.position >= 0
    ) {
      const data = {
        courseId: x.courseId,
        title: x.title,
        body: x.body,
        position: x.position,
      };
      return Response.json(
        x.id
          ? await db.lesson.update({ where: { id: x.id }, data })
          : await db.lesson.create({ data }),
      );
    }
    if (
      x.action === 'setting' &&
      ['siteTitle', 'siteDescription'].includes(x.key) &&
      text(x.value, 300)
    ) {
      return Response.json(
        await db.siteSetting.upsert({
          where: { key: x.key },
          create: { key: x.key, value: x.value },
          update: { value: x.value },
        }),
      );
    }
    return fail('Invalid request');
  } catch {
    return fail('Unable to save');
  }
}
