import { enrollmentConfigured } from '@/lib/operator';
import { identity } from '@/lib/auth';
import { db } from '@/lib/db';
import { stripe, site } from '@/lib/billing';
import { fail } from '@/lib/http';

export async function POST(req: Request) {
  const a = await identity(req);
  if (!a) return fail('Sign in required', 401);
  try {
    const priceId = process.env.STRIPE_PRICE_ID;
    if (!priceId || !enrollmentConfigured()) {
      return fail('New paid enrollment is not enabled', 503);
    }
    if (
      await db.subscription.findFirst({
        where: {
          userId: a.user.id,
          status: {
            in: ['active', 'trialing', 'past_due', 'unpaid', 'incomplete'],
          },
        },
      })
    ) {
      return fail('Manage your existing subscription', 409);
    }
    const p = new URLSearchParams({
      mode: 'subscription',
      'line_items[0][price]': priceId,
      'line_items[0][quantity]': '1',
      'subscription_data[metadata][userId]': a.user.id,
      client_reference_id: a.user.id,
      success_url: site() + '/student?payment=returned',
      cancel_url: site() + '/student',
    });
    if (a.user.email) p.set('customer_email', a.user.email);
    const s = await stripe('checkout/sessions', p);
    return Response.json({ url: s.url });
  } catch {
    return fail('Checkout unavailable', 503);
  }
}
