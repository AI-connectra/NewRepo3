import notebookRuns from '@/notebook-test-results.json';
import { headers } from 'next/headers';
import { reviewStatus } from '@/lib/reviews';
import { getPractice } from '@/lib/practice';
import { buildHybridProjectModel } from '@/lib/project-template';
import {
  getSessionUser,
  hasManualProjectAccess,
  hasProjectAccess,
  isFreeProject,
} from '@/lib/access';
import { db } from '@/lib/db';
import { enrollmentConfigured } from '@/lib/operator';
import { ProjectMentor } from '@/components/project-mentor';
import { ProjectWorkspace } from '@/components/project-workspace';
import { HeroProjectVisual } from '@/components/project-visuals';
import Link from 'next/link';
import { getProject } from '@/lib/catalog';
import { disciplines, symbols } from '@/lib/taxonomy';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Icon } from '@/components/icon';
import { getGuide, families } from '@/lib/guide';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }>; searchParams:Promise<{payment?:string}> };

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

export default async function ProjectPage({ params,searchParams }: Props) {
  const { id } = await params;
  const {payment}=await searchParams;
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
  const user = await getSessionUser(await headers());
  const isFree = isFreeProject(p);
  const hasAccess = await hasProjectAccess(p, user?.id);
  const locked = !hasAccess;
  const [manualAccess, progressRow, bookmarkRow] = user?.id
    ? await Promise.all([
        hasManualProjectAccess(user.id, p.id),
        db.progress
          .findUnique({
            where: { userId_projectId: { userId: user.id, projectId: p.id } },
            select: { percent: true },
          })
          .catch(() => null),
        db.bookmark
          .findUnique({
            where: { userId_projectId: { userId: user.id, projectId: p.id } },
            select: { projectId: true },
          })
          .catch(() => null),
      ])
    : [false, null, null];
  const isEnrolled = Boolean(user?.id && !locked && (manualAccess || progressRow));
  const isSaved = Boolean(user?.id && bookmarkRow);

  const run = Object.hasOwn(notebookRuns.projects, id)
    ? notebookRuns.projects[id as keyof typeof notebookRuns.projects]
    : undefined;
  const tested = hasAccess && Boolean(run && run.sha256 === d.notebookSha256);
  const reviews = await reviewStatus(p.id, d).catch(() => null);
  const hasNotebook =
    hasAccess && Boolean(g?.notebook && families.includes(g.notebook.id));

  const disciplineName = disciplines[p.discipline] || p.discipline;
  const hybrid = buildHybridProjectModel({
    id: p.id,
    disciplineName,
    data: d,
    guide: hasAccess ? g : undefined,
    practice: hasAccess ? practice : undefined,
  });

  // Strip full guide/implementation/code when locked so unpaid viewers only receive preview data
  const safeGuide =
    g && locked
      ? {
          ...g,
          background: '',
          prerequisites: '',
          dataset: '',
          baseline: '',
          methodology: '',
          workflow: [],
          implementation: [],
          evaluation: '',
          validation: '',
          deliverables: [],
          extensions: [],
          ethics: '',
          references: [],
          rubric: [],
          source: { name: g.source.name, notes: '' },
        }
      : g;

  const reviewLabel =
    reviews === null
      ? 'Review unavailable'
      : reviews.length === 2
        ? 'Reviewed'
        : reviews.length === 1
          ? `${reviews[0].role} reviewed`
          : 'Draft';

  return (
    <main className="wrap section project-portal">
      {payment==='returned'&&<p role="status" className="notice">Payment returned. If your project is still locked, the payment confirmation may be processing. Refresh this page shortly or check your account subscription.</p>}
      <div className="page-intro" style={{ paddingTop: 18, paddingBottom: 22 }}>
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
            <span className="tag tag-solid-teal">{p.id.toUpperCase()}</span>
            <span className="tag tag-solid-teal">{disciplineName}</span>
            {g?.method && <span className="tag tag-solid-teal">{g.method}</span>}
            <span className="tag tag-solid-teal">{reviewLabel}</span>
            <span className={isFree ? 'tag tag-teal' : 'tag tag-accent'}>
              {isFree
                ? 'Free Starter'
                : locked
                  ? 'Preview · Access Required'
                  : 'Project Unlocked'}
            </span>
            {isEnrolled && (
              <span className="tag tag-enrolled">
                <Icon name="check" size={13} />
                Enrolled
              </span>
            )}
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
            {txt(d.format) && <span className="tag">{txt(d.format)}</span>}
          </div>
        </div>

        <div className="project-hero-grid">
          <div>
            <h1 style={{ marginBottom: 10 }}>{d.title}</h1>
            <p style={{ marginBottom: 16 }}>{d.summary}</p>
            <div className="actions">
              {!locked && <Link className="button secondary" href={"/research-lab/"+p.id}>Open Research Lab</Link>}
              <a className="button primary" href="#workspace-top">
                {locked ? 'Preview Project' : isEnrolled ? 'Continue Project' : 'Start Project'}{' '}
                <Icon name="arrow" size={16} />
              </a>
              <Link
                className="button secondary"
                href={'/student?project=' + encodeURIComponent(p.id)}
              >
                {isEnrolled || isSaved ? '✓ Open in Student Portal' : 'Save Project'}
              </Link>
            </div>
          </div>

          <HeroProjectVisual
            discipline={p.discipline}
            disciplineName={disciplineName}
            projectId={p.id}
            method={g?.method || 'Applied AI'}
            notebookFamily={g?.notebook?.id || 'regression'}
            inputs={practice?.inputs || []}
            output={practice?.output || 'target'}
            unit={practice?.group || 'evaluation unit'}
            records={practice?.records}
            format={practice?.format}
          />
        </div>
      </div>

      <ProjectWorkspace
        projectId={p.id}
        discipline={p.discipline}
        disciplineName={disciplineName}
        projectTitle={d.title}
        difficulty={d.difficulty || 'Unspecified'}
        duration={d.duration || 'Self-paced'}
        formatLabel={txt(d.format) || 'Guided capstone'}
        overviewText={txt(d.description) || d.summary || ''}
        problemText={hasAccess ? txt(d.problem) : undefined}
        scopeNote={hasAccess ? txt(d.project_scope_note) : undefined}
        challengeText={txt(d.challenge)}
        dataPipelineText={hasAccess ? txt(d.data_pipeline) : undefined}
        prerequisitesText={txt(d.prerequisites)}
        techStack={Array.isArray(d.tech_stack) ? d.tech_stack.map(String) : []}
        hardwareTarget={txt(d.hardware_target)}
        aiTechniqueText={hasAccess ? txt(d.ai_technique) : undefined}
        performanceMetricsText={
          hasAccess ? txt(d.performance_metrics) : undefined
        }
        codeSnippet={hasAccess ? txt(d.code_snippet) : undefined}
        guide={safeGuide}
        practice={hasAccess ? practice : undefined}
        tested={tested}
        hasNotebook={hasNotebook}
        locked={locked}
        isSignedIn={Boolean(user)}
        isEnrolled={isEnrolled}
        recordedPercent={progressRow?.percent ?? 0}
        billingEnabled={enrollmentConfigured()}
        galleryCaption={hasAccess ? txt(d.gallery_caption) : undefined}
        galleryImages={
          hasAccess && Array.isArray(d.gallery_images)
            ? (d.gallery_images as { src: string; label: string }[])
            : undefined
        }
        hybrid={hybrid}
        mentorSlot={
          hasAccess ? (
            <ProjectMentor
              projectId={p.id}
              projectTitle={d.title}
              independentUnit={practice?.group}
              method={g?.method}
            />
          ) : null
        }
      />
    </main>
  );
}
