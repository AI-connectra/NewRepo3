import { headers } from 'next/headers';
import Link from 'next/link';
import { getSessionUser, hasPaidSubscription } from '@/lib/access';
import { enrollmentConfigured } from '@/lib/operator';
import { CheckoutButton } from '@/components/checkout-button';
import { Icon } from '@/components/icon';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Unlock Full Access | AI Connectra',
  description:
    'Compare free starter access and Pro subscription benefits across all 260 AI Connectra projects.',
};

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const projectId =
    typeof params.project === 'string' ? params.project : undefined;

  const user = await getSessionUser(await headers());
  const hasSub = await hasPaidSubscription(user?.id);
  const billingEnabled = enrollmentConfigured();

  return (
    <main className="wrap section project-portal">
      <div className="page-intro" style={{ paddingTop: 18, paddingBottom: 22 }}>
        <p className="breadcrumb">
          <Link href="/projects">Projects</Link>
          <span>/</span>
          <span>Unlock Full Access</span>
        </p>
        <span className="eyebrow">Membership &amp; Payment</span>
        <h1 style={{ marginTop: 6, marginBottom: 10 }}>
          Unlock All 260 AI Capstone Projects
        </h1>
        <p style={{ marginBottom: 0 }}>
          The first project in every discipline is free for everyone. Subscribe
          to unlock full project workspaces, starter notebooks, CSV datasets,
          100-point rubrics, and the Gemini Research Mentor.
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
              'Public preview (overview & research question) of all 260 projects',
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
            {projectId
              ? `Unlock Project ${projectId.toUpperCase()}`
              : 'Unlock Full Project Workspace'}
          </h2>
          <p className="muted">
            Get full access to your selected project’s phases, starter
            notebook, CSV dataset, 100-point rubric, and Gemini Research Mentor.
          </p>
          <ul className="learn-check-list">
            {[
              'Unlock all 260 projects across 10 academic disciplines',
              'Full 5-phase roadmaps, methodology & illustrative code excerpts',
              'Downloadable .ipynb starter notebooks & local CSV datasets',
              'Interactive 100-point rubrics & Gemini Research Mentor',
              'Access to published Premium courses',
            ].map((item) => (
              <li key={item}>
                <span className="learn-check-dot" aria-hidden="true">
                  <Icon name="check" size={12} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {!billingEnabled && !hasSub && (
            <p className="notice" style={{ marginTop: 14 }}>
              Pay in cash or via bKash/bank transfer, then share your registered
              email and project ID{projectId ? ` (${projectId.toUpperCase()})` : ''}{' '}
              at <strong>01733342787</strong> or{' '}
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
            hasSubscription={hasSub}
            billingEnabled={billingEnabled}
            projectId={projectId}
          />
        </section>
      </div>
    </main>
  );
}
