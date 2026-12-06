import Link from 'next/link';
import { operatorDetails } from '@/lib/operator';

export const metadata = {
  title: 'Refund and Cancellation Policy | AI Connectra',
  description:
    'Refund and cancellation terms for AI Connectra project access and courses.',
};

export default function RefundPolicy() {
  const { email } = operatorDetails();

  return (
    <main className="wrap section">
      <div className="page-intro">
        <p className="breadcrumb">
          <Link href="/policies">Policies</Link>
          <span>/</span>
          <span>Refund &amp; Cancellation Policy</span>
        </p>
        <span className="eyebrow">Operator Policy</span>
        <h1>Refund and Cancellation Policy</h1>
        <p>
          Clear guidelines for project unlocks, course enrollments, and
          subscription cancellations.
        </p>
      </div>

      <div style={{ display: 'grid', gap: 18 }}>
        <section className="plain-card">
          <h2>1. Per-Project Access (Cash, bKash, or Bank Transfer)</h2>
          <ul>
            <li>
              Before purchasing project access, learners can try the free
              starter project in every discipline and preview every project’s
              overview and research question.
            </li>
            <li>
              Because unlocked projects grant immediate access to downloadable
              starter notebooks, datasets, and rubrics, manual/cash project
              unlocks are generally non-refundable once accessed.
            </li>
            <li>
              If you experience a verified technical issue that prevents access,
              or accidentally unlocked the wrong project without downloading its
              materials, contact us within <strong>7 days</strong> for an
              exchange or refund review.
            </li>
          </ul>
        </section>

        <section className="plain-card">
          <h2>2. Recurring Subscriptions (When Enabled)</h2>
          <p>
            If you enroll in a recurring subscription via Stripe Checkout, you
            may cancel anytime from your Student Workspace billing portal before
            the next renewal date. Access remains active until the end of the
            paid billing period.
          </p>
        </section>

        <section className="plain-card">
          <h2>3. How to Request Support</h2>
          <p>
            Share your registered account email, project ID, and payment
            reference via:
          </p>
          <ul>
            <li>
              Phone: <a href="tel:+8801733342787">01733342787</a>
            </li>
            <li>
              Facebook:{' '}
              <a
                href="https://www.facebook.com/AIConnectra"
                target="_blank"
                rel="noreferrer"
              >
                https://www.facebook.com/AIConnectra
              </a>
            </li>
            {email && (
              <li>
                Email: <a href={'mailto:' + email}>{email}</a>
              </li>
            )}
          </ul>
        </section>
      </div>
    </main>
  );
}
