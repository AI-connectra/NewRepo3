import {createHmac,timingSafeEqual} from 'node:crypto';import {db} from '@/lib/db';import {stripe} from '@/lib/billing';import {fail} from '@/lib/http';
export const runtime='nodejs';
export async function POST(req:Request){
 const secret=process.env.STRIPE_WEBHOOK_SECRET;if(!secret)return fail('Not configured',503);
 const raw=await req.text();if(raw.length>500000)return fail('Too large',413);
 const parts=(req.headers.get('stripe-signature')||'').split(',');const t=parts.find(p=>p.startsWith('t='))?.slice(2);
 if(!t||!/^\d+$/.test(t)||Math.abs(Date.now()/1000-Number(t))>300)return fail('Invalid signature');
 const expected=createHmac('sha256',secret).update(t+'.'+raw).digest();
 if(!parts.filter(p=>/^v1=[a-f0-9]{64}$/i.test(p)).some(p=>timingSafeEqual(expected,Buffer.from(p.slice(3),'hex'))))return fail('Invalid signature');
 try{
  const e=JSON.parse(raw);
  if(!['customer.subscription.created','customer.subscription.updated','customer.subscription.deleted'].includes(e.type))return Response.json({ok:true});
  if(await db.paymentEvent.findUnique({where:{id:e.id}}))return Response.json({ok:true});
  const s=await stripe('subscriptions/'+encodeURIComponent(e.data.object.id));
  const userId=s.metadata?.userId,projectId=s.metadata?.projectId;
  if(typeof userId!=='string'||!userId)return fail('Missing account metadata');
  const project=typeof projectId==='string'&&/^[-a-z0-9_]{1,100}$/.test(projectId)?await db.project.findUnique({where:{id:projectId},select:{id:true}}):null;
  if(projectId&&!project)return fail('Invalid project metadata');
  const existing=await db.subscription.findUnique({where:{providerId:s.id}});
  if(existing&&existing.userId!==userId)return fail('Subscription account mismatch');
  await db.$transaction(async tx=>{
   await tx.paymentEvent.create({data:{id:e.id}});
   await tx.subscription.upsert({where:{providerId:s.id},create:{userId,projectId:project?.id??null,providerId:s.id,status:s.status},update:{status:s.status}});
  });
  return Response.json({ok:true});
 }catch{return fail('Retry webhook',500);}
}
