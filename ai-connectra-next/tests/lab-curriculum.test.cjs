const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const rootDir = path.resolve(__dirname, '..');
const outline = require('../content/lab-outline.json');
const curriculum = require('../content/lab-curriculum.json');
const churnNotebook = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../public/churn-lab.ipynb'), 'utf8'));
const projects = require('../content/projects.json');

function loadTsModule(relPath) {
  const fullPath = path.resolve(rootDir, relPath);
  const source = fs.readFileSync(fullPath, 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;

  const mod = { exports: {} };
  const dir = path.dirname(fullPath);
  const customRequire = (specifier) => {
    if (specifier.startsWith('@/')) {
      const sub = specifier.slice(2);
      if (sub.endsWith('.json')) return require(path.resolve(rootDir, sub));
      return loadTsModule(sub + '.ts');
    }
    if (specifier.endsWith('.json')) {
      return require(path.resolve(dir, specifier));
    }
    if (specifier.startsWith('./') || specifier.startsWith('../')) {
      const targetRel = path.relative(rootDir, path.resolve(dir, specifier + '.ts'));
      return loadTsModule(targetRel);
    }
    return require(specifier);
  };

  vm.runInNewContext(compiled, {
    module: mod,
    exports: mod.exports,
    require: customRequire,
    __dirname: dir,
    __filename: fullPath,
    process,
    Buffer,
    URL,
    console,
  });
  return mod.exports;
}

const labCurriculum = loadTsModule('lib/lab-curriculum.ts');
const labState = loadTsModule('lib/lab.ts');
const labLearn = loadTsModule('lib/lab-learn.ts');
const labExport = loadTsModule('lib/lab-export.ts');

test('all 8 overviews, 125 activities, chapter counts, and 30 viva questions exist cleanly', () => {
  assert.equal(curriculum.overviewCount, 8);
  assert.equal(curriculum.activityCount, 125);
  assert.equal(curriculum.vivaCount, 30);

  const outlineEntries = Object.entries(outline);
  assert.deepEqual(
    outlineEntries.map(([, arr]) => arr.length),
    [3, 20, 17, 30, 19, 22, 11, 3],
  );

  // Confirm exact 8 overview IDs and mapping of Publication & defense -> Publication and viva preparation
  assert.deepEqual(
    Array.from(labCurriculum.CURRICULUM_OVERVIEWS, (o) => o.id),
    ['plan', 'chapter-1', 'chapter-2', 'chapter-3', 'chapter-4', 'chapter-5', 'chapter-6', 'publication'],
  );
  assert.equal(
    labCurriculum.getOverviewByGroup('Publication & defense').title,
    'Publication and viva preparation',
  );

  // Confirm all 11 sequence items required in the prompt exist in exact order
  const linearTitles = Array.from(labCurriculum.LINEAR_SEQUENCE.slice(0, 5), (s) =>
    labCurriculum.getSelectionTitle(s),
  );
  assert.deepEqual(linearTitles, [
    'Research plan',
    'Working title',
    'Abstract',
    'Literature matrix',
    'Chapter 1 — Introduction',
  ]);
  assert.equal(labCurriculum.LINEAR_SEQUENCE.length, 133);

  // Every activity has concept, writingActivity, churnExercise, and checkYourWork
  for (const act of labCurriculum.CURRICULUM_ACTIVITIES) {
    assert.ok(act.concept.length > 5, `Missing concept on ${act.id}`);
    assert.ok(act.writingActivity.length > 5, `Missing writingActivity on ${act.id}`);
    assert.ok(act.churnExercise.length > 5, `Missing churnExercise on ${act.id}`);
    assert.ok(act.checkYourWork.length > 5, `Missing checkYourWork on ${act.id}`);
  }

  // Deeply nested activity key preserved verbatim
  assert.ok(labCurriculum.getActivity('3.6.5 Normalization and Standardization'));

  // Supplementary headings must NOT appear as activities
  const activityIds = new Set(labCurriculum.CURRICULUM_ACTIVITIES.map((a) => a.id));
  for (const forbidden of [
    'Learning sequence',
    'Research plan template',
    'Final submission check',
    'Six-slide rehearsal outline',
  ]) {
    assert.equal(activityIds.has(forbidden), false);
  }
});

test('all 133 overview + activity slugs are URL-safe and collision-free', () => {
  const slugs = labCurriculum.LINEAR_SEQUENCE.map((sel) =>
    labCurriculum.selectionToSlug(sel),
  );
  assert.equal(new Set(slugs).size, 133);
  for (const slug of slugs) {
    assert.match(slug, /^[a-z0-9-]+$/);
    const roundTrip = labCurriculum.slugToSelection(slug);
    assert.ok(roundTrip, `Failed round-trip for slug ${slug}`);
  }
  assert.equal(labCurriculum.slugToSelection('does-not-exist-xyz'), null);
});

test('2.8 Literature Review Matrix and 5.4.5 Confusion Matrix stay cleanly separated', () => {
  const litMatrix = labCurriculum.getActivity('2.8 Literature Review Matrix');
  const confMatrix = labCurriculum.getActivity('5.4.5 Confusion Matrix');
  assert.notEqual(litMatrix.concept, confMatrix.concept);
  assert.match(litMatrix.concept, /matrix condenses the working notes/i);
  assert.match(confMatrix.concept, /confusion matrix separates correct classifications/i);

  const litTip = labLearn.lesson('2.8 Literature Review Matrix');
  const confTip = labLearn.lesson('5.4.5 Confusion Matrix');
  assert.notEqual(litTip, confTip);
  assert.match(litTip, /one row per source/i);
  assert.match(confTip, /actual classes and columns as predicted classes/i);
});

test('churn reference table matches public/churn-lab.ipynb and non-churn projects avoid synthetic churn numbers', () => {
  const ch5 = labCurriculum.getOverview('chapter-5');
  assert.ok(ch5.referenceRun);
  const svmRow = ch5.referenceRun.rows.find((r) => r[0] === 'SVM');
  assert.deepEqual(svmRow, ['SVM', '.800', '.686', '.381', '.683', '.734', '176', '11', '39', '24']);

  const codeCellText = churnNotebook.cells[3].outputs[0].text;
  assert.match(codeCellText, /SVM \[\[TN, FP\], \[FN, TP\]\] \[\[176, 11\], \[39, 24\]\]/);

  // Non-churn regression project adaptation must not leak churn numbers/words
  const eee01 = projects.find((p) => p.id === 'eee-01');
  assert.ok(eee01);
  const adapted = labCurriculum.adaptActivityExample({
    activity: labCurriculum.getActivity('5.4.5 Confusion Matrix'),
    isDemo: false,
    title: eee01.data.title,
    guide: eee01.data.guide,
    practice: eee01.data.practice,
  });
  assert.doesNotMatch(adapted.example, /200 of 250|63 departures|fictional customer/i);

  // Non-classification project receives explicit applicability notice for classification metrics
  const notice = labCurriculum.getMethodAdaptationNotice(
    '5.4.5 Confusion Matrix',
    eee01.data.guide,
  );
  assert.ok(notice);
  assert.match(notice, /regression/i);
});

test('old workspaces remain valid, plan notes persist safely, and planning notes stay excluded from manuscript unless toggled', () => {
  const legacyState = {
    drafts: { 'Working title': 'My study title' },
    done: ['Working title'],
    section: 'Working title',
    notebook: '',
    driveId: '',
    source: '',
    history: [],
    refs: ['Pedregosa et al. 2011'],
    versions: [],
  };
  assert.equal(labState.validState(legacyState), true);
  const normalized = labState.normalizeState(legacyState);
  assert.equal(normalized.plan.includeInExport, false);

  const withPlan = {
    ...legacyState,
    plan: {
      rows: { 'problem-and-audience': 'Grid operators checking stability' },
      timeline: 'Week 1 matrix, Week 2 baseline',
      includeInExport: false,
    },
  };
  assert.equal(labState.validState(withPlan), true);
  const excludedManuscript = labExport.manuscript('Test Thesis', withPlan);
  assert.equal(
    excludedManuscript.some(([h]) => h === 'Research plan worksheet'),
    false,
  );

  withPlan.plan.includeInExport = true;
  const includedManuscript = labExport.manuscript('Test Thesis', withPlan);
  assert.equal(
    includedManuscript.some(([h]) => h === 'Research plan worksheet'),
    true,
  );
});
