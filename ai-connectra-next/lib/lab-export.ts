import { sections, type State, cells } from './lab';
import { PLAN_TEMPLATE_ROWS } from './lab-curriculum';
export function download(name: string, data: Blob | string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(
    typeof data === 'string'
      ? new Blob([data], { type: 'text/plain;charset=utf-8' })
      : data,
  );
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
export function manuscript(title: string, w: State) {
  const planEntries: [string, string][] = [];
  if (w.plan?.includeInExport) {
    const filledRows = PLAN_TEMPLATE_ROWS.filter((r) => w.plan?.rows?.[r.key]?.trim());
    const table = filledRows.length
      ? [
          '| Decision | Working answer |',
          '|---|---|',
          ...filledRows.map(
            (r) => `| ${r.label} | ${(w.plan?.rows?.[r.key] || '').replace(/\r?\n+/g, ' ').replace(/\|/g, '\\|')} |`,
          ),
        ].join('\n')
      : '';
    const timeline = w.plan?.timeline?.trim() ? `\n\n### Timeline notes\n\n${w.plan.timeline.trim()}` : '';
    const body = (table + timeline).trim();
    if (body) planEntries.push(['Research plan worksheet', body]);
  }
  return [
    [title, ''],
    ...planEntries,
    ...sections.filter((s) => w.drafts[s]).map((s) => [s, w.drafts[s]]),
    ['References', w.refs.map((r, i) => '[' + (i + 1) + '] ' + r).join('\n')],
  ];
}
export async function exportWork(title: string, w: State, format: string) {
  const parts = manuscript(title, w);
  const escape = (s: string) =>
    s.replace(
      /[\\{}%$&#_^~]/g,
      (c) =>
        (
          ({
            '\\': '\\textbackslash{}',
            '^': '\\textasciicircum{}',
            '~': '\\textasciitilde{}',
          }) as Record<string, string>
        )[c] || '\\' + c,
    );
  const files: Record<string, string | Blob> = {
    'thesis.md': parts
      .map(([s, t], i) => (i ? '## ' : '# ') + s + '\n\n' + t)
      .join('\n\n'),
    'thesis.tex':
      '\\documentclass{article}\n\\begin{document}\n' +
      parts
        .map(([s, t]) => '\\section*{' + escape(s) + '}\n' + escape(t))
        .join('\n\n') +
      '\n\\end{document}',
    'sources.bib': w.refs
      .map((r, i) => '@misc{ref' + (i + 1) + ', note={' + escape(r) + '}}')
      .join('\n'),
    'workspace.json': JSON.stringify(w, null, 2),
  };
  if (w.notebook) {
    files['research.ipynb'] = w.notebook;
    files['research.py'] = cells(w.notebook)
      .filter((c) => c.code)
      .map((c) => c.text)
      .join('\n\n');
  }
  if (format === 'thesis.docx' || format === 'project.zip') {
    const { Document, Packer, Paragraph, HeadingLevel } = await import('docx');
    files['thesis.docx'] = await Packer.toBlob(
      new Document({
        sections: [
          {
            children: parts.flatMap(([s, t], i) => [
              new Paragraph({
                text: s,
                heading: i ? HeadingLevel.HEADING_1 : HeadingLevel.TITLE,
              }),
              ...t.split('\n').map((text) => new Paragraph({ text })),
            ]),
          },
        ],
      }),
    );
  }
  if (format === 'project.zip') {
    const Zip = (await import('jszip')).default;
    const zip = new Zip();
    for (const [name, data] of Object.entries(files)) zip.file(name, data);
    return download(format, await zip.generateAsync({ type: 'blob' }));
  }
  download(format, files[format]);
}
