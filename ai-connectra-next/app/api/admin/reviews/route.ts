import {admin} from '@/lib/auth';
import {db} from '@/lib/db';
import {body,fail,text} from '@/lib/http';
import {revision} from '@/lib/reviews';

export async function GET(req: Request) {
  if (!await admin(req)) return fail('Administrator authorization required',403);
  const id=new URL(req.url).searchParams.get('id');
  if (!id) return fail('Select a project.');
  const project=await db.project.findUnique({where:{id},select:{data:true}});
  if (!project) return fail('Unknown project',404);
  const entries=await db.projectReview.findMany({
    where:{projectId:id,revision:revision(project.data)},orderBy:{role:'asc'},
    select:{role:true,note:true,createdAt:true}
  });
  return Response.json(entries);
}

export async function POST(req: Request) {
  const session=await admin(req);
  if (!session) return fail('Administrator authorization required',403);
  try {
    const input=await body(req);
    if (!text(input.id,100) || !['Technical','Academic'].includes(input.role) || !text(input.note,2000))
      return fail('Choose a review role and record the evidence you inspected.');
    const project=await db.project.findUnique({where:{id:input.id},select:{data:true}});
    if (!project) return fail('Unknown project',404);
    const hash=revision(project.data);
    if (hash!==revision(input.data)) return fail('The project has changed. Reload the saved version before signing.',409);
    const key={projectId:input.id,revision:hash,role:input.role};
    await db.projectReview.upsert({where:{projectId_revision_role:key},create:{...key,reviewerId:session.user.id,note:input.note.trim()},
      update:{reviewerId:session.user.id,note:input.note.trim(),createdAt:new Date()}});
    return Response.json({ok:true});
  } catch { return fail('Unable to record review',503); }
}
