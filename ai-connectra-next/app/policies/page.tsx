import Link from 'next/link';
import { operatorDetails } from '@/lib/operator';

export const metadata = {
  title: 'Policies | AI Connectra',
};

export default function Policies() {
  const { privacy, terms, refund } = operatorDetails();
  const links = [
    {
      label: 'Privacy policy',
      href: privacy || '/policies/privacy',
      desc: 'Account data, browser storage, AI mentor usage, and deletion requests.',
    },
    {
      label: 'Enrollment terms',
      href: terms || '/policies/terms',
      desc: 'Educational scope, single-user access rules, and dataset licensing.',
    },
    {
      label: 'Refund and cancellation policy',
      href: refund || '/policies/refund',
      desc: 'Project access unlocks, technical issue support, and cancellations.',
    },
  ];

  return (
    <main className="wrap section">
      <div className="page-intro">
        <span className="eyebrow">Operator Policies</span>
        <h1>Privacy and enrollment policies</h1>
        <p>
          Transparent terms for learner data, project access, and course
          enrollment.
        </p>
      </div>

      <section className="plain-card" style={{ marginBottom: 20 }}>
        <h2>Learning and account data</h2>
        <p>
          Open Academy progress and theme preferences are stored in your
          browser. Signing in connects your bookmarks, project access, course
          progress, and profile to your account.
        </p>
        <p style={{ marginBottom: 0 }}>
          Use the support channel for questions about your account or a
          correction to learning materials. <Link href="/contact">Contact support</Link>
        </p>
      </section>

      <div className="card-grid">
        {links.map((item) => (
          <article className="plain-card" key={item.label}>
            <h3>{item.label}</h3>
            <p>{item.desc}</p>
            {item.href.startsWith('https://') ? (
              <a className="text-link" href={item.href}>
                Read {item.label.toLowerCase()} →
              </a>
            ) : (
              <Link className="text-link" href={item.href}>
                Read {item.label.toLowerCase()} →
              </Link>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}
