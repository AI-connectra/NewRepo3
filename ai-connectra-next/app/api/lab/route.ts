import { identity } from '@/lib/auth';
import { hasResearchLabAccess } from '@/lib/access';
import { getProject } from '@/lib/catalog';
import { db } from '@/lib/db';
import { fail, text } from '@/lib/http';
import { demo } from '@/lib/lab-demo';
import { initial, validState, sections, validBlocks } from '@/lib/lab';
import { canReview } from '@/lib/lab-access';
export async function POST(req: Request) {
  try {
    const owner = (await identity(req))?.user.id;
    if (!owner) return fail('Sign in again.', 401);
    if (!req.headers.get('content-type')?.startsWith('application/json'))
      return fail('JSON required');
    const raw = await req.text();
    if (Buffer.byteLength(raw) > 3500000)
      return fail(
        'Workspace exceeds 3.5 MB. Reduce notebook output size or clear old versions.',
        413,
      );
    const {
      action,
      project,
      state,
      revision,
      section,
      blocks,
      id,
      feedback,
      approved,
    } = JSON.parse(raw) || {};
    if (!text(project, 100) || !/^[-a-z0-9_]+$/.test(project))
      return fail('Invalid project');
    if (action === 'lesson' || action === 'publish') {
      if (!canReview(owner, project))
        return fail('Teaching permission required', 403);
      if (!sections.includes(section)) return fail('Invalid section');
      const where = { project_section: { project, section } };
      if (action === 'lesson')
        return Response.json(
          (await db.labLesson.findUnique({ where })) || {
            revision: 0,
            blocks: [],
          },
        );
      if (!Number.isSafeInteger(revision) || !validBlocks(blocks))
        return fail(
          'Fill each block before publishing. Limit 40 blocks of 6,000 characters.',
        );
      const count =
        revision === 0
          ? await db.labLesson.createMany({
              data: [{ project, section, editor: owner, blocks }],
              skipDuplicates: true,
            })
          : await db.labLesson.updateMany({
              where: { project, section, revision },
              data: { blocks, editor: owner, revision: { increment: 1 } },
            });
      return count.count
        ? Response.json({ revision: revision + 1 })
        : fail('Lesson changed. Reload before publishing.', 409);
    }
    if (action === 'review') {
      if (!canReview(owner, project))
        return fail('Review permission required', 403);
      if (
        !text(id, 100) ||
        !text(feedback, 5000) ||
        typeof approved !== 'boolean'
      )
        return fail('Enter feedback');
      const result = await db.labSubmission.updateMany({
        where: { id, project, owner: { not: owner } },
        data: { reviewer: owner, feedback, approved },
      });
      return result.count
        ? Response.json({ ok: true })
        : fail('No eligible submission', 404);
    }
    const p = project === demo.id ? demo : await getProject(project);
    if (!p || !(await hasResearchLabAccess(p, owner)))
      return fail('Enroll in this project first to open its Research Lab.', 403);
    const where = { owner_project: { owner, project } };
    if (action === 'open') {
      const row = await db.labWorkspace.upsert({
        where,
        create: { owner, project, state: initial },
        update: {},
        include: {
          submissions: {
            orderBy: { createdAt: 'desc' },
            select: {
              section: true,
              createdAt: true,
              feedback: true,
              approved: true,
              id: true,
            },
          },
        },
      });
      const lessons = await db.labLesson.findMany({
        where: { project },
        select: { section: true, blocks: true },
      });
      return Response.json({ ...row, lessons });
    }
    if (!Number.isSafeInteger(revision)) return fail('Missing revision');
    const conflict = () =>
      fail(
        'Another tab saved changes. Export your draft before reloading.',
        409,
      );
    if (action === 'save' && validState(state)) {
      const saved = await db.labWorkspace.updateMany({
        where: { owner, project, revision },
        data: { state, revision: { increment: 1 } },
      });
      return saved.count
        ? Response.json({ revision: revision + 1 })
        : conflict();
    }
    if (action === 'submit' && sections.includes(section)) {
      const w = await db.labWorkspace.findUnique({ where });
      if (!w || w.revision !== revision) return conflict();
      const draft = validState(w.state) && w.state.drafts[section];
      if (!text(draft, 50000))
        return fail('Write a section of up to 50,000 characters first.');
      const result = await db.labSubmission.create({
        data: { owner, project, section, draft },
        select: {
          section: true,
          id: true,
          createdAt: true,
          feedback: true,
          approved: true,
        },
      });
      return Response.json(result);
    }
    return fail('Invalid workspace request');
  } catch (e) {
    return e instanceof SyntaxError
      ? fail('Invalid JSON')
      : fail('Workspace unavailable. Check the database and migration.', 503);
  }
}
