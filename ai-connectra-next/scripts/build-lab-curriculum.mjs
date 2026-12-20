import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const mdPath = path.join(root, 'content', 'Research-Lab-Curriculum.md');
const outlinePath = path.join(root, 'content', 'lab-outline.json');
const outPath = path.join(root, 'content', 'lab-curriculum.json');

const md = fs.readFileSync(mdPath, 'utf8').replace(/\r\n/g, '\n');
const outline = JSON.parse(fs.readFileSync(outlinePath, 'utf8'));

const OUTLINE_GROUPS = Object.entries(outline);
const ALL_ACTIVITIES = OUTLINE_GROUPS.flatMap(([, items]) => items);
if (ALL_ACTIVITIES.length !== 125) {
  throw new Error(`Expected 125 outline activities, got ${ALL_ACTIVITIES.length}`);
}

const OVERVIEW_SPECS = [
  { id: 'plan', groupKey: 'Research plan', displayTitle: 'Research plan', rawHeading: '##Research plan' },
  { id: 'chapter-1', groupKey: 'Introduction', displayTitle: 'Chapter 1 — Introduction', rawHeading: '##Chapter 1 — Introduction' },
  { id: 'chapter-2', groupKey: 'Literature Review', displayTitle: 'Chapter 2 — Literature Review', rawHeading: '##Chapter 2 — Literature Review' },
  { id: 'chapter-3', groupKey: 'Research Methodology', displayTitle: 'Chapter 3 — Research Methodology', rawHeading: '##Chapter 3 — Research Methodology' },
  { id: 'chapter-4', groupKey: 'Implementation And Experimental Setup', displayTitle: 'Chapter 4 — Implementation and Experimental Setup', rawHeading: '##Chapter 4 — Implementation and Experimental Setup' },
  { id: 'chapter-5', groupKey: 'Results And Discussion', displayTitle: 'Chapter 5 — Results and Discussion', rawHeading: '##Chapter 5 — Results and Discussion' },
  { id: 'chapter-6', groupKey: 'Conclusion And Future Work', displayTitle: 'Chapter 6 — Conclusion and Future Work', rawHeading: '##Chapter 6 — Conclusion and Future Work' },
  { id: 'publication', groupKey: 'Publication & defense', displayTitle: 'Publication and viva preparation', rawHeading: '##Publication and viva preparation' },
];

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const cleanMdLine = (s) => s.replace(/  +$/g, '').trim();

function splitTopLevelSections(text) {
  const lines = text.split('\n');
  const blocks = [];
  let current = { heading: '_preamble', lines: [] };
  for (const line of lines) {
    if (line.startsWith('##') && !line.startsWith('###')) {
      blocks.push(current);
      current = { heading: line.trim(), lines: [] };
    } else {
      current.lines.push(line);
    }
  }
  blocks.push(current);
  return blocks;
}

function parseOverview(spec, rawBody) {
  const lines = rawBody.split('\n');
  let i = 0;
  while (i < lines.length && !lines[i].trim()) i++;
  const questionLine = lines[i]?.trim() || '';
  const guidingQuestion = questionLine.replace(/^\*\*|\*\*$/g, '').trim();
  i++;

  const explanationParts = [];
  while (i < lines.length && !lines[i].startsWith('### Work through these steps')) {
    if (lines[i].trim()) explanationParts.push(lines[i].trim());
    i++;
  }
  const explanation = explanationParts.join(' ');

  if (lines[i]?.startsWith('### Work through these steps')) i++;
  const steps = [];
  while (i < lines.length && !lines[i].startsWith('**Illustrative passage**')) {
    const m = lines[i].trim().match(/^\d+\.\s+(.*)$/);
    if (m) steps.push(m[1].trim());
    i++;
  }

  if (lines[i]?.startsWith('**Illustrative passage**')) i++;
  const passageLines = [];
  const passageExplainParts = [];
  let seenQuote = false;
  while (i < lines.length && !lines[i].startsWith('**What to produce**')) {
    const t = lines[i].trim();
    if (t.startsWith('>')) {
      seenQuote = true;
      passageLines.push(t.replace(/^>\s?/, ''));
    } else if (seenQuote && t) {
      passageExplainParts.push(t);
    }
    i++;
  }

  if (lines[i]?.startsWith('**What to produce**')) i++;
  const produceParts = [];
  while (i < lines.length && !lines[i].startsWith('**Before moving on**')) {
    if (lines[i].trim()) produceParts.push(lines[i].trim());
    i++;
  }

  if (lines[i]?.startsWith('**Before moving on**')) i++;
  const checkParts = [];
  let referenceRun = null;
  while (i < lines.length && !lines[i].startsWith('### Reference run')) {
    if (lines[i].trim()) checkParts.push(lines[i].trim());
    i++;
  }

  if (lines[i]?.startsWith('### Reference run')) {
    const refText = lines.slice(i + 1).join('\n').trim();
    const refLines = refText.split('\n').map((l) => l.trim()).filter(Boolean);
    const sourceNote = refLines.find((l) => !l.startsWith('|')) || '';
    const tableLines = refLines.filter((l) => l.startsWith('|'));
    const headers = tableLines[0].split('|').slice(1, -1).map((c) => c.trim());
    const rows = tableLines.slice(2).map((row) =>
      row.split('|').slice(1, -1).map((c) => c.trim())
    );
    const caption = refLines.slice(refLines.lastIndexOf(tableLines[tableLines.length - 1]) + 1).join(' ');
    referenceRun = { sourceNote, headers, rows, caption };
  }

  return {
    id: spec.id,
    slug: spec.id,
    groupKey: spec.groupKey,
    title: spec.displayTitle,
    guidingQuestion,
    explanation,
    steps,
    illustrativePassage: passageLines.join(' '),
    passageExplanation: passageExplainParts.join(' '),
    expectedDeliverable: produceParts.join(' '),
    finalCheck: checkParts.join(' '),
    referenceRun,
  };
}

function parseActivity(id, groupKey, rawBody) {
  // Split out Viva subsection if present on Viva notes
  let mainText = rawBody;
  let vivaQuestions = null;
  const vivaIdx = rawBody.indexOf('### Viva practice');
  if (vivaIdx !== -1) {
    mainText = rawBody.slice(0, vivaIdx);
    const vivaRaw = rawBody.slice(vivaIdx);
    const qMatches = [...vivaRaw.matchAll(/\*\*(\d+)\.\s+([^*]+)\*\*\s*\n([^\n*][^\n]*)/g)];
    vivaQuestions = qMatches.map((m) => ({
      number: Number(m[1]),
      question: m[2].trim(),
      answer: m[3].trim(),
    }));
  }

  const lines = mainText.split('\n');
  const markers = [
    '**Concept**',
    '**Writing activity**',
    '**Churn exercise**',
    '**Check your work**',
    '**Title builder**',
    '**Drafting scaffold**',
    '**Copy this structure into your notes**',
    '**Alignment worksheet**',
    '**Lab workflow**',
    '**Six-slide rehearsal outline**',
  ];

  const sections = {};
  let currentMarker = null;
  for (const rawLine of lines) {
    const trimmed = cleanMdLine(rawLine);
    if (markers.includes(trimmed)) {
      currentMarker = trimmed.replace(/\*\*/g, '');
      sections[currentMarker] = [];
    } else if (currentMarker) {
      sections[currentMarker].push(rawLine);
    }
  }

  const joinField = (name) =>
    (sections[name] || [])
      .map((l) => cleanMdLine(l))
      .filter(Boolean)
      .join('\n');

  const concept = joinField('Concept');
  const writingActivity = joinField('Writing activity');
  const churnExercise = joinField('Churn exercise');
  const checkYourWork = joinField('Check your work');

  if (!concept || !writingActivity || !churnExercise || !checkYourWork) {
    throw new Error(`Activity "${id}" missing required fields: ${JSON.stringify({ concept, writingActivity, churnExercise, checkYourWork })}`);
  }

  const extras = [];
  for (const extraName of [
    'Title builder',
    'Drafting scaffold',
    'Copy this structure into your notes',
    'Alignment worksheet',
    'Lab workflow',
    'Six-slide rehearsal outline',
  ]) {
    if (sections[extraName]) {
      extras.push({
        title: extraName,
        content: sections[extraName].join('\n').trim(),
      });
    }
  }

  return {
    id,
    slug: slugify(id),
    groupKey,
    concept,
    writingActivity,
    churnExercise,
    checkYourWork,
    extras,
    vivaQuestions,
  };
}

const blocks = splitTopLevelSections(md);
const blockMap = new Map(blocks.map((b) => [b.heading, b.lines.join('\n')]));

// Parse supplementary global sections
const templateRaw = blockMap.get('## Research plan template') || '';
const planTemplateRows = templateRaw
  .split('\n')
  .map((l) => l.trim())
  .filter((l) => l.startsWith('|'))
  .slice(2)
  .map((row) => {
    const cols = row.split('|').slice(1, -1).map((c) => c.trim());
    return { key: slugify(cols[0]), label: cols[0], placeholder: cols[1] || '' };
  });

const finalCheckRaw = blockMap.get('## Final submission check') || '';
const finalSubmissionChecks = finalCheckRaw
  .split('\n')
  .map((l) => l.trim())
  .filter((l) => l.startsWith('- [ ] '))
  .map((l) => l.slice(6).trim());

// Parse 8 overviews
const overviews = OVERVIEW_SPECS.map((spec) => {
  const raw = blockMap.get(spec.rawHeading);
  if (!raw) throw new Error(`Missing overview heading: ${spec.rawHeading}`);
  return parseOverview(spec, raw);
});

// Parse 125 activities using lab-outline.json as authority
const activities = [];
for (const [groupKey, groupItems] of OUTLINE_GROUPS) {
  for (const id of groupItems) {
    const raw = blockMap.get(`## ${id}`);
    if (!raw) throw new Error(`Missing curriculum activity section: "## ${id}"`);
    activities.push(parseActivity(id, groupKey, raw));
  }
}

// Verify zero slug collisions across all 8 overviews + 125 activities = 133 items
const allSlugs = [
  ...overviews.map((o) => o.slug),
  ...activities.map((a) => a.slug),
];
const slugSet = new Set(allSlugs);
if (slugSet.size !== 133) {
  throw new Error(`Slug collision detected! Expected 133 unique slugs, got ${slugSet.size}`);
}

const vivaItem = activities.find((a) => a.id === 'Viva notes');
if (!vivaItem?.vivaQuestions || vivaItem.vivaQuestions.length !== 30) {
  throw new Error(`Expected 30 viva questions, got ${vivaItem?.vivaQuestions?.length}`);
}

const output = {
  version: 1,
  overviewCount: overviews.length,
  activityCount: activities.length,
  vivaCount: vivaItem.vivaQuestions.length,
  planTemplateRows,
  finalSubmissionChecks,
  overviews,
  activities,
};

fs.writeFileSync(outPath, JSON.stringify(output, null, 2) + '\n', 'utf8');
console.log(`Generated ${outPath}: ${overviews.length} overviews, ${activities.length} activities, ${vivaItem.vivaQuestions.length} viva questions, ${planTemplateRows.length} template rows, ${finalSubmissionChecks.length} final checks.`);
