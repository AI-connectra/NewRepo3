import { enrollmentConfigured } from '@/lib/operator';
import { identity } from '@/lib/auth';
import { db } from '@/lib/db';
import { stripe, site } from '@/lib/billing';
import { fail } from '@/lib/http';
import {getProjectPrice} from '@/lib/project-billing';
import {isFreeProject} from '@/lib/access';

export async function POST(req: Request) {
  const a = await identity(req);
  if (!a) return fail('Sign in required', 401);
  try {
    const input=await req.json().catch(()=>null);
    const projectId=input?.projectId;
    if(typeof projectId!=='string'||!/^[-a-z0-9_]{1,100}$/.test(projectId))return fail('Select a project first',400);
    const project=await db.project.findFirst({where:{id:projectId,published:true},select:{id:true,position:true,data:true}});
    if(!project)return fail('Project unavailable',404);
    if(isFreeProject({position:project.position,data:project.data as Record<string,unknown>}))return fail('This project is free',400);
    const priceId = process.env.STRIPE_PRICE_ID;
    if (!priceId || !enrollmentConfigured()) {
      return fail('New paid enrollment is not enabled', 503);
    }
    if(!await getProjectPrice())return fail('Project price is unavailable',503);
    if (
      await db.subscription.findFirst({
        where: {
          userId: a.user.id,
          projectId,
          status: {
            in: ['active', 'trialing', 'past_due', 'unpaid', 'incomplete'],
          },
        },
      })
    ) {
      return fail('You already have a subscription for this project', 409);
    }
    const p = new URLSearchParams({
      mode: 'subscription',
      'line_items[0][price]': priceId,
      'line_items[0][quantity]': '1',
      'subscription_data[metadata][userId]': a.user.id,
      'subscription_data[metadata][projectId]': projectId,
      'metadata[projectId]': projectId,
      client_reference_id: a.user.id,
      success_url: site() + '/projects/' + encodeURIComponent(projectId) + '?payment=returned',
      cancel_url: site() + '/pricing?project=' + encodeURIComponent(projectId),
    });
    const prior=await db.subscription.findFirst({where:{userId:a.user.id},orderBy:{updatedAt:'desc'}});
    if(prior){
      const previous=await stripe('subscriptions/'+encodeURIComponent(prior.providerId));
      if(typeof previous.customer==='string')p.set('customer',previous.customer);
    }
    if(!p.has('customer')&&a.user.email)p.set('customer_email',a.user.email);
    const s = await stripe('checkout/sessions', p);
    return Response.json({ url: s.url });
  } catch {
    return fail('Checkout unavailable', 503);
  }
}
