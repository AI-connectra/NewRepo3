import Link from 'next/link';
import {operatorDetails} from '@/lib/operator';

export default function Contact() {
  const { email } = operatorDetails();
  return (
    <main className="wrap section">
      <div className="page-intro">
        <span className="eyebrow">Support &amp; Community</span>
        <h1>Contact AI Connectra</h1>
        <p>
          Reach out for project guidance, catalog corrections, or account and
          enrollment inquiries.
        </p>
      </div>

      <div className="two-grid">
        <section className="plain-card">
          <h2>Direct Contact</h2>
          <p>
            Connect with us directly by phone or through our official Facebook
            page.
          </p>
          <div className="actions" style={{ flexWrap: 'wrap', marginBottom: 16 }}>
            <a className="button primary" href="tel:+8801733342787">
              Call: 01733342787
            </a>
            <a
              className="button secondary"
              href="https://www.facebook.com/AIConnectra"
              target="_blank"
              rel="noreferrer"
            >
              Facebook: AIConnectra
            </a>
          </div>
          <p className="muted" style={{ marginBottom: 0 }}>
            Facebook:{' '}
            <a
              href="https://www.facebook.com/AIConnectra"
              target="_blank"
              rel="noreferrer"
            >
              https://www.facebook.com/AIConnectra
            </a>
          </p>
        </section>

        <section className="plain-card">
          <h2>Student and editorial support</h2>
          <p>
            For a catalog correction, include the project ID, the section and a
            reference. For account or billing questions, include the course
            title. Keep passwords and payment details private.
          </p>
          {email ? (
            <a className="button primary" href={'mailto:' + email}>
              {email}
            </a>
          ) : (
            <p role="status" className="muted">
              Support email will appear here once configured by the operator.
            </p>
          )}
          <p style={{ marginTop: 14, marginBottom: 0 }}>
            <Link href="/policies">Privacy and enrollment policies</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
