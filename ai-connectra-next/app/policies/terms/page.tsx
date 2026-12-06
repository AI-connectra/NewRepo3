import Link from 'next/link';

export const metadata = {
  title: 'Enrollment Terms | AI Connectra',
  description: 'Terms of use for AI Connectra projects, notebooks, and courses.',
};

export default function EnrollmentTerms() {
  return (
    <main className="wrap section">
      <div className="page-intro">
        <p className="breadcrumb">
          <Link href="/policies">Policies</Link>
          <span>/</span>
          <span>Enrollment Terms</span>
        </p>
        <span className="eyebrow">Operator Policy</span>
        <h1>Enrollment &amp; Platform Terms</h1>
        <p>
          Rules and academic scope governing access to AI Connectra projects,
          starter notebooks, and published courses.
        </p>
      </div>

      <div style={{ display: 'grid', gap: 18 }}>
        <section className="plain-card">
          <h2>1. Educational Purpose</h2>
          <p>
            All capstone guides, starter notebooks, and synthetic/reference
            datasets on AI Connectra are educational starting points. They do
            not constitute certified engineering, medical, legal, or financial
            advice, and do not guarantee specific academic grades or thesis
            outcomes.
          </p>
        </section>

        <section className="plain-card">
          <h2>2. Individual Account &amp; Project Access</h2>
          <ul>
            <li>
              The first project in each discipline is open for free preview and
              practice.
            </li>
            <li>
              Granted project access and course enrollments are licensed to an
              individual learner account. Sharing login credentials or
              redistributing paid notebooks and course materials is not
              permitted.
            </li>
          </ul>
        </section>

        <section className="plain-card">
          <h2>3. External Datasets &amp; Attribution</h2>
          <p>
            Starter datasets and external references remain subject to their
            original creators’ licenses and terms (recorded in{' '}
            <a href="/datasets/credits.json">credits.json</a>). Learners are
            responsible for verifying data rights before conducting external or
            published research.
          </p>
        </section>
      </div>
    </main>
  );
}
