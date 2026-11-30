export type Practice = {
  records: number; inputs: string[]; output: string; group: string;
  kind?: string; file?: string; credit?: string; activity: string; format: string; license: string; scope: string
};
export function getPractice(value: unknown): Practice | undefined {
  if (!value || typeof value !== 'object') return;
  const item = value as Record<string, unknown>;
  if (typeof item.records !== 'number' || !Number.isInteger(item.records) || item.records < 1) return;
  if (!Array.isArray(item.inputs) || !item.inputs.length || !item.inputs.every(x => typeof x === 'string')) return;
  if (!['output','group','activity','format','license','scope'].every(key => typeof item[key] === 'string')) return;
  if (['kind','file','credit'].some(key=>item[key]!==undefined && typeof item[key]!=='string')) return;
  return item as Practice;
}
