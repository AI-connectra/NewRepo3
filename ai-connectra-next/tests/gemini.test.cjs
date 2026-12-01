const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const projects = require('../content/projects.json');

function loadTsModule(relPath) {
  const fullPath = path.resolve(__dirname, '..', relPath);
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
    if (specifier.startsWith('./') || specifier.startsWith('../')) {
      const targetRel = path.relative(
        path.resolve(__dirname, '..'),
        path.resolve(dir, specifier + '.ts'),
      );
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
  });
  return mod.exports;
}

test('package.json uses current @google/genai SDK >= 3.5.0', () => {
  const pkg = require('../package.json');
  assert.ok(pkg.dependencies['@google/genai'], '@google/genai dependency missing');
  assert.equal(pkg.dependencies['@google/generative-ai'], undefined);
  const genaiPkg = require('../node_modules/@google/genai/package.json');
  const [major, minor] = genaiPkg.version.split('.').map(Number);
  assert.ok(major > 3 || (major === 3 && minor >= 5), `Expected >= 3.5.0, got ${genaiPkg.version}`);
});

test('Gemini integration uses Interactions API and current Gemini 4 models', () => {
  const files = [
    'lib/gemini.ts',
    'app/api/projects/[id]/mentor/route.ts',
    'app/api/recommend/route.ts',
    'app/api/admin/ai/route.ts',
  ];
  for (const file of files) {
    const src = fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');
    assert.doesNotMatch(src, /@google\/generative-ai/);
    assert.doesNotMatch(src, /generateContent/);
    assert.doesNotMatch(src, /gemini-(1\.5|2\.0|2\.5)/);
  }

  const geminiLib = fs.readFileSync(path.resolve(__dirname, '..', 'lib/gemini.ts'), 'utf8');
  assert.match(geminiLib, /interactions\.create/);
  assert.match(geminiLib, /gemini-4-hydrogen/);
  assert.match(geminiLib, /previous_interaction_id/);
  assert.doesNotMatch(geminiLib, /\b(temperature|top_p|top_k)\b/);
});

test('mentor prompt builder grounds system instructions in project guide and starter dataset', () => {
  const mentorPrompt = loadTsModule('lib/mentor-prompt.ts');
  const sample = projects[0];
  const instruction = mentorPrompt.buildMentorSystemInstruction(sample);

  assert.match(instruction, new RegExp(sample.id));
  assert.ok(instruction.includes(sample.data.title));
  assert.ok(instruction.includes(sample.data.guide.research_question));
  assert.ok(instruction.includes(sample.data.practice.group));
  assert.ok(instruction.includes('100 points'));

  const starters = mentorPrompt.getMentorStarterPrompts(
    sample.data.title,
    sample.data.practice.group,
  );
  assert.equal(starters.length, 4);
  assert.ok(starters[1].prompt.includes(sample.data.practice.group));
});

test('interaction ID validation and SSE formatting behave safely', () => {
  const mentorPrompt = loadTsModule('lib/mentor-prompt.ts');
  assert.equal(mentorPrompt.isValidInteractionId('int_abc123-XYZ'), true);
  assert.equal(mentorPrompt.isValidInteractionId('bad id with spaces'), false);
  assert.equal(mentorPrompt.isValidInteractionId('../etc'), false);
  assert.equal(mentorPrompt.isValidInteractionId('ab'), false);

  const frame = mentorPrompt.formatSseEvent('delta', { text: 'Hello' });
  assert.equal(frame, 'event: delta\ndata: {"text":"Hello"}\n\n');
});
