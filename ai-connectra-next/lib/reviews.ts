import 'server-only';
import {createHash} from 'node:crypto';
import {db} from './db';

function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).sort(([a],[b])=>a<b?-1:a>b?1:0)
      .map(([key,item])=>[key,canonical(item)]));
  }
  return value;
}
export function revision(data: unknown) {
  return createHash('sha256').update(JSON.stringify(canonical(data))).digest('hex');
}
export async function reviewStatus(projectId: string, data: unknown) {
  if (process.env.CATALOG_PREVIEW === '1' && process.env.NODE_ENV !== 'production') return [];
  return db.projectReview.findMany({where:{projectId,revision:revision(data)},select:{role:true,createdAt:true}});
}
