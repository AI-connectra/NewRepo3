import outline from '../content/lab-outline.json';
export const sections = Object.values(outline).flat();
export const initial = {
  drafts: {} as Record<string, string>,
  done: [] as string[],
  section: sections[0],
  notebook: '',
  driveId: '',
  source: '',
  history: [] as string[],
  refs: [] as string[],
  versions: [] as { section: string; text: string; date: string }[],
};
export type State = typeof initial;
export function plain(v: unknown): string {
  return typeof v === 'string'
    ? v
    : Array.isArray(v)
      ? v.filter((s) => typeof s === 'string').join('')
      : '';
}
export function cells(raw: string) {
  if (!raw) return [];
  const n = JSON.parse(raw);
  if (n?.nbformat !== 4 || !Array.isArray(n.cells) || n.cells.length > 500)
    throw Error('Select a Jupyter v4 notebook with at most 500 cells.');
  return n.cells.map((c: any, i: number) => {
    if (!['code', 'markdown', 'raw'].includes(c?.cell_type))
      throw Error('Invalid cell');
    const outputs = Array.isArray(c.outputs) ? c.outputs : [];
    return {
      index: i,
      code: c.cell_type === 'code',
      text: plain(c.source),
      output: outputs
        .map((o: any) =>
          plain(o?.text || o?.data?.['text/plain'] || o?.traceback),
        )
        .join('\n')
        .trim(),
      images: outputs
        .map((o: any) => plain(o?.data?.['image/png']))
        .filter((s: string) => s && /^[a-zA-Z0-9+/=\s]+$/.test(s)) as string[],
    };
  }) as {
    index: number;
    code: boolean;
    text: string;
    output: string;
    images: string[];
  }[];
}
export function validState(v: any): v is State {
  const str = (x: unknown) => typeof x === 'string';
  if (!(
    v &&
    sections.includes(v.section) &&
    v.drafts &&
    typeof v.drafts === 'object' &&
    !Array.isArray(v.drafts) &&
    Object.entries(v.drafts).every(
      ([k, t]) => sections.includes(k) && str(t),
    ) &&
    Array.isArray(v.done) &&
    v.done.every((k: string) => sections.includes(k)) &&
    new Set(v.done).size === v.done.length &&
    [v.history, v.refs].every((x) => Array.isArray(x) && x.every(str)) &&
    Array.isArray(v.versions) &&
    v.versions.every(
      (x: any) => sections.includes(x?.section) && str(x.text) && str(x.date),
    ) &&
    str(v.driveId) &&
    str(v.source) &&
    str(v.notebook)
  ))
    return false;
  try {
    cells(v.notebook);
    return true;
  } catch {
    return false;
  }
}
export const kinds = [
  'Explanation',
  'Example',
  'Python',
  'Equation',
  'Reference',
  'Assignment',
  'Checklist',
  'Quiz',
  'Hint',
  'Reference output',
];
export type Block = { kind: string; body: string };
export function validBlocks(b: unknown): b is Block[] {
  return (
    Array.isArray(b) &&
    b.length <= 40 &&
    b.every(
      (x) =>
        kinds.includes(x?.kind) &&
        typeof x.body === 'string' &&
        x.body.trim().length &&
        x.body.length <= 6000,
    )
  );
}
