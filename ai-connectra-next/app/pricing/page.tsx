import { headers } from 'next/headers';
import Link from 'next/link';
import { getSessionUser, hasProjectAccess } from '@/lib/access';
import {db} from '@/lib/db';
import {getProjectPrice} from '@/lib/project-billing';
import { enrollmentConfigured } from '@/lib/operator';
import { CheckoutButton } from '@/components/checkout-button';
import { Icon } from '@/components/icon';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Project Access | AI Connectra',
  description: 'Preview a project and review its subscription price before checkout.',
};

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const requestedId=typeof params.project==='string'?params.project:'';
  const project=/^[-a-z0-9_]{1,100}$/.test(requestedId)?await db.project.findFirst({where:{id:requestedId,published:true},select:{id:true,position:true,data:true}}):null;
  const projectId=project?.id;
  const projectTitle=project&&typeof (project.data as Record<string,unknown>).title==='string'?(project.data as Record<string,unknown>).title as string:projectId;

  const user = await getSessionUser(await headers());
  const hasSub = project?await hasProjectAccess({id:project.id,position:project.position,data:project.data as Record<string,unknown>},user?.id):false;
  const projectSubscription=user&&projectId?await db.subscription.findFirst({where:{userId:user.id,projectId,status:{in:['active','trialing']}}}):null;
  const billingEnabled = enrollmentConfigured();
  const price=billingEnabled?await getProjectPrice():null;

  return (
    <main className="wrap section project-portal">
      <div className="page-intro" style={{ paddingTop: 18, paddingBottom: 22 }}>
        <p className="breadcrumb">
          <Link href="/projects">Projects</Link>
          <span>/</span>
          <span>Project Access</span>
        </p>
        <span className="eyebrow">Membership &amp; Payment</span>
        <h1 style={{ marginTop: 6, marginBottom: 10 }}>Unlock One Project</h1>
        <p style={{ marginBottom: 0 }}>
          The first project in every discipline is free. Choose one project to
          unlock its full workspace, notebook, dataset, rubric, and research mentor.
        </p>
      </div>

      <div className="two-grid">
        <section className="plain-card">
          <span className="tag tag-teal">Free Starter</span>
          <h2 style={{ marginTop: 12 }}>Explore &amp; Try First Projects</h2>
          <p className="muted">
            Included for every visitor with no payment required.
          </p>
          <ul className="learn-check-list">
            {[
              'Full access to the first project in all 10 disciplines',
              'Public preview (overview & research question) of other projects',
              'Six-stage AI Academy learning pathway and module labs',
              'Starter notebooks & CSV fixtures on free starter projects',
            ].map((item) => (
              <li key={item}>
                <span className="learn-check-dot" aria-hidden="true">
                  <Icon name="check" size={12} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="actions" style={{ marginTop: 18 }}>
            <Link className="button secondary" href="/projects">
              Browse Free Starters
            </Link>
          </div>
        </section>

        <section className="plain-card card-teal-accent">
          <span className="tag tag-solid-teal">
            {hasSub ? 'Access Active' : 'Project Access'}
          </span>
          <h2 style={{ marginTop: 12 }}>
            {projectId?`Unlock ${projectTitle}`:'Select a Project'}
          </h2>
          <p className="muted">
            Get full access to your selected project’s phases, starter
            notebook, CSV dataset, 100-point rubric, and Gemini Research Mentor.
          </p>
          <ul className="learn-check-list">
            {[
              'Access to the selected project only',
              'Full 5-phase roadmap, methodology & illustrative code excerpts',
              'Downloadable .ipynb starter notebooks & local CSV datasets',
              'Interactive 100-point rubrics & Gemini Research Mentor',
              'Access while this project subscription remains active',
            ].map((item) => (
              <li key={item}>
                <span className="learn-check-dot" aria-hidden="true">
                  <Icon name="check" size={12} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          {projectId&&billingEnabled&&price&&<p className="notice"><strong>{price.label}</strong><br/>{price.duration} The subscription renews until canceled. The final amount and terms appear in Stripe Checkout.</p>}
          {projectId&&billingEnabled&&!price&&<p className="notice">The project price is temporarily unavailable. Checkout is paused.</p>}
          {!projectId&&<p className="notice">Choose a project from the catalog to review its access options.</p>}

          {!billingEnabled && !hasSub && projectId && (
            <p className="notice" style={{ marginTop: 14 }}>
              Online checkout is not available. Contact us with project ID{' '}
              <strong>{projectId.toUpperCase()}</strong> to receive the exact price,
              access duration, and payment instructions before paying:{' '}
              <strong>01733342787</strong> or{' '}
              <a
                href="https://www.facebook.com/AIConnectra"
                target="_blank"
                rel="noreferrer"
              >
                Facebook (AIConnectra)
              </a>{' '}
              so an admin can unlock that project on your account immediately.
            </p>
          )}

          <CheckoutButton
            isSignedIn={Boolean(user)}
            hasSubscription={Boolean(projectSubscription)}
            hasAccess={hasSub}
            billingEnabled={billingEnabled&&Boolean(price)}
            projectId={projectId}
          />
        </section>
      </div>
    </main>
  );
}
