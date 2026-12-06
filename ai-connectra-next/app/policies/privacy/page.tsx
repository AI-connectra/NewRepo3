import Link from 'next/link';
import { operatorDetails } from '@/lib/operator';

export const metadata = {
  title: 'Privacy Policy | AI Connectra',
  description: 'How AI Connectra collects, uses, and protects learner data.',
};

export default function PrivacyPolicy() {
  const { email } = operatorDetails();

  return (
    <main className="wrap section">
      <div className="page-intro">
        <p className="breadcrumb">
          <Link href="/policies">Policies</Link>
          <span>/</span>
          <span>Privacy Policy</span>
        </p>
        <span className="eyebrow">Operator Policy</span>
        <h1>Privacy Policy</h1>
        <p>
          How AI Connectra handles account information, learning progress,
          browser storage, and AI mentor requests.
        </p>
      </div>

      <div style={{ display: 'grid', gap: 18 }}>
        <section className="plain-card">
          <h2>1. Information We Collect</h2>
          <ul>
            <li>
              <strong>Account details:</strong> When you register, we store your
              email address and display name in our PostgreSQL database to
              authenticate your session.
            </li>
            <li>
              <strong>Learning &amp; access records:</strong> Saved project
              bookmarks, milestone progress, course lesson completions, and
              granted project access records.
            </li>
            <li>
              <strong>Browser storage:</strong> Theme preference and
              project-workspace checklists are saved locally in your browser’s{' '}
              <code>localStorage</code>.
            </li>
          </ul>
        </section>

        <section className="plain-card">
          <h2>2. AI Mentor &amp; Payment Processing</h2>
          <ul>
            <li>
              <strong>Gemini Research Mentor:</strong> Questions submitted to
              the project mentor are sent to the Gemini API solely to generate
              educational guidance for that project.
            </li>
            <li>
              <strong>Payments:</strong> We do not store raw card numbers. When
              card checkout is enabled, payments are processed by Stripe. Manual
              cash, bKash, or bank-transfer confirmations only record a brief
              administrative receipt note.
            </li>
          </ul>
        </section>

        <section className="plain-card">
          <h2>3. Your Rights &amp; Contact</h2>
          <p>
            We do not sell personal data. To update or delete your account and
            associated records, contact us:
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
