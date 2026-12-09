import {db} from '@/lib/db';import {identity} from '@/lib/auth';
export const dynamic='force-dynamic';
export async function GET(req:Request){const a=await identity(req);const paid=a&&await db.subscription.findFirst({where:{userId:a.user.id,projectId:null,status:{in:['active','trialing']}}});const courses=await db.course.findMany({where:{published:true},include:{lessons:{orderBy:{position:'asc'}}}});return Response.json(courses.map(c=>({...c,lessons:c.lessons.map(l=>({...l,body:c.premium&&!paid?null:l.body}))})));}
