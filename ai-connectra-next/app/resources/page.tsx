import Link from 'next/link';
import { datasets, notebooks, guides } from '@/lib/resources';
import { Icon } from '@/components/icon';

export const metadata = {
  title: 'Research and learning resources | AI Connectra',
};

export default function Page() {
  return (
    <main className="wrap section">
      <div className="page-intro intro-split">
        <div>
          <span className="eyebrow">Research resources</span>
          <h1>Tools for reproducible learning</h1>
          <p>
            Candidate data sources, runnable practice notebooks and practical
            guides. External resources are starting points; confirm current
            access and licensing before academic or commercial use.
          </p>
          <div className="actions">
            <a href="#datasets" className="button secondary">
              Datasets
            </a>
            <a href="#notebooks" className="button secondary">
              Notebooks
            </a>
            <a href="#research" className="button secondary">
              Research guides
            </a>
          </div>
        </div>

        <aside className="intro-snapshot" aria-label="Resource pack summary">
          <h3>Resource Pack</h3>
          <div className="snapshot-rows">
            <div className="snapshot-row">
              <span>Candidate Datasets</span>
              <span className="tag tag-teal">{datasets.length} repos</span>
            </div>
            <div className="snapshot-row">
              <span>Method Notebooks</span>
              <span className="tag tag-teal">{notebooks.length} .ipynb</span>
            </div>
            <div className="snapshot-row">
              <span>Research Templates</span>
              <span className="tag tag-accent">3 CSV / MD</span>
            </div>
          </div>
        </aside>
      </div>

      <section id="datasets" className="section">
        <div className="section-head">
          <div>
            <h2>Dataset library</h2>
            <p>
              Ten discipline-specific candidate repositories, not verified data
              bundles.
            </p>
          </div>
        </div>
        <div className="card-grid">
          {datasets.map((d) => (
            <article className="plain-card" key={d.name}>
              <span className="eyebrow">{d.discipline}</span>
              <h3>{d.name}</h3>
              <p>{d.use}</p>
              <p className="muted">{d.check}</p>
              <a
                href={d.url}
                target="_blank"
                rel="noreferrer"
                className="text-link"
              >
                Visit source <Icon name="arrow" size={16} />
              </a>
            </article>
          ))}
        </div>
      </section>

      <section id="notebooks" className="section">
        <h2>Starter notebook library</h2>
        <p className="muted">
          Self-contained method demonstrations. Most use synthetic data; vision
          uses the locally packaged scikit-learn digits teaching dataset. They
          do not reproduce the full capstones.
        </p>
        <div className="card-grid">
          {notebooks.map(([id, title]) => (
            <article className="plain-card" key={id}>
              <span className="discipline-icon">
                <Icon name="code" />
              </span>
              <h3>{title}</h3>
              <p>
                Download a Jupyter notebook, run the cells, and interpret the
                actual output.
              </p>
              <a
                href={'/notebooks/' + id + '.ipynb'}
                download
                className="button secondary small"
              >
                Download .ipynb
              </a>
            </article>
          ))}
        </div>
        <p>
          <a href="/notebooks/requirements.txt" download>
            Python dependencies
          </a>
        </p>
      </section>

      <section id="project-guides" className="section">
        <h2>Project guides</h2>
        <p>
          Follow a worked example from its research question through data
          preparation, baseline and evaluation.
        </p>
        <div className="actions">
          <Link href="/projects/civil-22">Concrete strength</Link>
          <Link href="/projects/eee-04">Solar forecasting</Link>
          <Link href="/projects/cs-07">Image retrieval</Link>
          <Link href="/projects">Browse all guides</Link>
        </div>
      </section>

      <section id="research" className="section">
        <h2>Research guides</h2>
        {guides.map(([title, body]) => (
          <details className="guide-section" key={title}>
            <summary>{title}</summary>
            <p>{body}</p>
          </details>
        ))}
        <div className="actions" style={{ marginTop: 24 }}>
          <a
            className="button primary"
            href="/templates/evidence-matrix.csv"
            download
          >
            Evidence matrix template
          </a>
          <a
            className="button secondary"
            href="/templates/research-protocol.md"
            download
          >
            Research protocol template
          </a>
          <a
            className="button secondary"
            href="/templates/experiment-log.csv"
            download
          >
            Experiment log
          </a>
        </div>
      </section>

      <Link href="/academy" className="text-link">
        Continue to the AI Academy <Icon name="arrow" />
      </Link>
    </main>
  );
}
