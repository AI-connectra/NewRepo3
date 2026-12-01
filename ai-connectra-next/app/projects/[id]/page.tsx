import notebookRuns from '@/notebook-test-results.json';
import { reviewStatus } from '@/lib/reviews';
import { getPractice } from '@/lib/practice';
import { ProjectMentor } from '@/components/project-mentor';
import { ProjectWorkspace } from '@/components/project-workspace';
import Link from 'next/link';
import { getProject } from '@/lib/catalog';
import { disciplines, symbols } from '@/lib/taxonomy';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Icon } from '@/components/icon';
import { getGuide, families } from '@/lib/guide';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }> };

const txt = (v: unknown) => (typeof v === 'string' ? v : undefined);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = await getProject(id).catch(() => null);
  return p
    ? {
        title: p.data.title + ' | AI Connectra',
        description: p.data.summary?.slice(0, 160),
      }
    : { title: 'Project unavailable', robots: { index: false } };
}

export default async function ProjectPage({ params }: Props) {
  const { id } = await params;
  let p;
  try {
    p = await getProject(id);
  } catch {
    return (
      <main className="wrap section">
        <h1>Project temporarily unavailable</h1>
        <p>The live catalog could not be reached.</p>
        <Link href="/projects">Return to catalog</Link>
      </main>
    );
  }
  if (!p) notFound();

  const d = p.data;
  const g = getGuide(d.guide);
  const practice = getPractice(d.practice);
  const run = Object.hasOwn(notebookRuns.projects, id)
    ? notebookRuns.projects[id as keyof typeof notebookRuns.projects]
    : undefined;
  const tested = Boolean(run && run.sha256 === d.notebookSha256);
  const reviews = await reviewStatus(p.id, d).catch(() => null);
  const hasNotebook = Boolean(g?.notebook && families.includes(g.notebook.id));

  const reviewLabel =
    reviews === null
      ? 'Review unavailable'
      : reviews.length === 2
        ? 'Reviewed'
        : reviews.length === 1
          ? `${reviews[0].role} reviewed`
          : 'Draft';

  return (
    <main className="wrap section">
      <div className="page-intro" style={{ paddingTop: 18, paddingBottom: 20 }}>
        <nav className="discipline-nav compact" aria-label="Switch discipline">
          <Link className="discipline-pill" href="/projects">
            All disciplines
          </Link>
          {Object.entries(disciplines).map(([k, label]) => (
            <Link
              key={k}
              href={'/projects?discipline=' + k}
              className={
                p.discipline === k ? 'discipline-pill active' : 'discipline-pill'
              }
              aria-current={p.discipline === k ? 'page' : undefined}
            >
              <Icon name={symbols[k]} size={14} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        <div className="intro-top-row">
          <div className="project-tags">
            <span className="tag tag-solid-teal">
              {disciplines[p.discipline] || p.discipline}
            </span>
            {g?.method && <span className="tag tag-solid-teal">{g.method}</span>}
            <span className="tag tag-solid-teal">{reviewLabel}</span>
          </div>

          <div className="project-tags">
            <span className="tag">
              Difficulty: {d.difficulty || 'Unspecified'}
            </span>
            {d.duration && (
              <span className="tag">
                <Icon name="clock" size={14} />
                {d.duration}
              </span>
            )}
          </div>
        </div>

        <h1 style={{ marginBottom: 10 }}>{d.title}</h1>
        <p style={{ marginBottom: 0 }}>{d.summary}</p>
      </div>

      <ProjectWorkspace
        projectId={p.id}
        projectTitle={d.title}
        overviewText={txt(d.description) || d.summary || ''}
        problemText={txt(d.problem)}
        scopeNote={txt(d.project_scope_note)}
        challengeText={txt(d.challenge)}
        dataPipelineText={txt(d.data_pipeline)}
        prerequisitesText={txt(d.prerequisites)}
        techStack={Array.isArray(d.tech_stack) ? d.tech_stack.map(String) : []}
        hardwareTarget={txt(d.hardware_target)}
        aiTechniqueText={txt(d.ai_technique)}
        performanceMetricsText={txt(d.performance_metrics)}
        guide={g}
        practice={practice}
        tested={tested}
        hasNotebook={hasNotebook}
        galleryCaption={txt(d.gallery_caption)}
        galleryImages={
          Array.isArray(d.gallery_images)
            ? (d.gallery_images as { src: string; label: string }[])
            : undefined
        }
        mentorSlot={
          <ProjectMentor
            projectId={p.id}
            projectTitle={d.title}
            independentUnit={practice?.group}
            method={g?.method}
          />
        }
      />
    </main>
  );
}
