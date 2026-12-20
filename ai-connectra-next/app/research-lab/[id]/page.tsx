import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { getSessionUser, hasResearchLabAccess } from '@/lib/access';
import { getProject } from '@/lib/catalog';
import { demo } from '@/lib/lab-demo';
import { getGuide } from '@/lib/guide';
import { getPractice } from '@/lib/practice';
import Workspace from './workspace';
export default async function Learn({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const p = id === demo.id ? demo : await getProject(id);
  if (!p) notFound();
  const user = await getSessionUser(await headers());
  if (!user)
    redirect('/login?next=' + encodeURIComponent('/research-lab/' + id));
  if (!(await hasResearchLabAccess(p, user.id))) redirect('/projects/' + id);
  return (
    <Workspace
      key={user.id + id}
      project={id}
      title={p.data.title}
      guide={getGuide(p.data.guide)}
      practice={getPractice(p.data.practice)}
    />
  );
}
