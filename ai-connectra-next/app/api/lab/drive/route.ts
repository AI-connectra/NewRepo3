import { identity } from '@/lib/auth';
import { auth } from '@/lib/better-auth';
import { googleConfig, driveScope } from '@/lib/google-config';
import { transfer } from '@/lib/drive-transfer';
import { db } from '@/lib/db';
import { validState, cells } from '@/lib/lab';
import { getProject } from '@/lib/catalog';
import { demo } from '@/lib/lab-demo';
import { hasResearchLabAccess } from '@/lib/access';
import { fail } from '@/lib/http';
export const dynamic = 'force-dynamic';

async function credentials(req: Request, userId: string) {
  try {
    const account = await db.account.findFirst({
      where: { userId, providerId: 'google' },
      select: { id: true },
    });
    if (!account) return null;
    const grant = await auth.api.getAccessToken({
      headers: req.headers,
      body: { accountId: account.id },
    });
    if (
      !grant.accessToken ||
      !grant.scopes.includes(driveScope) ||
      (grant.accessTokenExpiresAt &&
        new Date(grant.accessTokenExpiresAt).getTime() <= Date.now())
    )
      return null;
    return grant.accessToken;
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  if (!googleConfig) return Response.json({ enabled: false });
  const session = await identity(req);
  if (!session) return Response.json({ enabled: true, connected: false });
  return Response.json({
    enabled: true,
    connected: !!(await credentials(req, session.user.id)),
  });
}

export async function POST(req: Request) {
  const session = await identity(req);
  if (!session) return fail('Sign in to AI Connectra again.', 401);
  if (!googleConfig) return fail('Google integration is not configured.', 503);
  if (!req.headers.get('content-type')?.startsWith('application/json'))
    return fail('JSON required.');
  const { project, action, revision } =
    (await req.json().catch(() => null)) || {};
  if (
    typeof project !== 'string' ||
    !/^[-a-z0-9_]{1,100}$/.test(project) ||
    !['create', 'sync'].includes(action) ||
    !Number.isSafeInteger(revision)
  )
    return fail('Invalid notebook request.');
  const owner = session.user.id;
  const p = project === demo.id ? demo : await getProject(project);
  if (!p || !(await hasResearchLabAccess(p, owner)))
    return fail('Enroll in this project first to open its Research Lab.', 403);
  const row = await db.labWorkspace.findUnique({
    where: { owner_project: { owner, project } },
  });
  if (!row || row.revision !== revision)
    return fail('Reload the saved workspace before continuing.', 409);
  const w = row.state;
  if (
    !validState(w) ||
    !w.notebook ||
    (action === 'sync' && !/^[\w-]+$/.test(w.driveId))
  )
    return fail('Save a notebook copy first.');
  const token = await credentials(req, session.user.id);
  if (!token) return fail('Reconnect Google Drive to continue.', 428);
  try {
    const value = await transfer(
      token,
      w.notebook,
      action === 'sync' ? w.driveId : undefined,
    );
    if (action === 'sync') {
      if (!cells(value).length) throw Error();
      return Response.json({ notebook: value });
    }
    if (!/^[\w-]+$/.test(value)) throw Error();
    return Response.json({ driveId: value });
  } catch {
    return fail(
      'Drive transfer failed. Check the saved file, size and permissions, or refresh Google access.',
      502,
    );
  }
}
