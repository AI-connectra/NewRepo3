import Link from 'next/link';
import { Icon } from './icon';
import { disciplines, symbols } from '@/lib/taxonomy';
import type { Project } from '@/lib/catalog';

export function ProjectCard({ p }: { p: Project }) {
  const d = p.data;
  const guide = d.guide as { method?: string; readiness?: string } | undefined;
  const isFree = p.position === 0 || d.free === true;

  return (
    <article className="project-card">
      <div className="project-meta">
        <span className="discipline-icon">
          <Icon name={symbols[p.discipline]} />
        </span>
        <span className="eyebrow">
          {disciplines[p.discipline] || p.discipline}
        </span>
        <span className={isFree ? 'tag tag-teal' : 'tag tag-accent'}>
          {isFree ? 'Free Starter' : 'Project Access · Preview'}
        </span>
        <span className="tag">{d.difficulty || 'Unspecified'}</span>
      </div>
      <h3>
        <Link href={'/projects/' + p.id}>{d.title}</Link>
      </h3>
      <p>{d.summary}</p>
      <div className="project-tags">
        <span>
          <Icon name="clock" size={15} />
          {d.duration || 'Self-paced'}
        </span>
        <span>{guide?.method || 'Applied AI'}</span>
      </div>
      <div className="card-end">
        <span className="muted">{guide?.readiness || 'Draft guide'}</span>
        <Link href={'/projects/' + p.id}>
          {isFree ? 'Open project' : 'Preview project'} <Icon name="arrow" size={16} />
        </Link>
      </div>
    </article>
  );
}
