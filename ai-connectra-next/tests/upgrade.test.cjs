const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');const rows=require('../content/projects.json');const methods=require('../content/notebooks/methods.json');
const required=['background','research_question','learning_objectives','prerequisites','dataset','source','baseline','methodology','workflow','implementation','evaluation','validation','deliverables','extensions','ethics','references','rubric','notebook','readiness','method','dataset_status','hardware'];
test('all 260 guides are structured, unique and correctly marked draft',()=>{assert.equal(rows.length,260);assert.equal(new Set(rows.map(r=>r.data.title)).size,260);assert.equal(new Set(rows.map(r=>r.data.summary)).size,260);assert.equal(new Set(rows.map(r=>r.data.prerequisites)).size,260);for(const r of rows){for(const k of required)assert.ok(r.data.guide[k],r.id+' '+k);assert.equal(r.data.guide.rubric.reduce((a,x)=>a+x.points,0),100);assert.match(r.data.guide.readiness,/Draft/);assert.ok(methods[r.data.guide.notebook.id],r.id);assert.equal(r.data.guide.notebook.project_file,r.id);assert.ok(JSON.stringify(r.data).length<180000)}});
test('every published starter has a file, local CSV path, project data contract and a 100-point rubric',()=>{
  const manifest=require('../content/notebooks/project-index.json');
  for(const {id,data} of rows){
    const notebook=JSON.parse(fs.readFileSync('content/notebooks/projects/'+id+'.ipynb'));
    assert.equal(notebook.nbformat,4);assert.equal(manifest[id].title,data.title);
    const code=notebook.cells.filter(c=>c.cell_type==='code').map(c=>c.source.join('')).join('\n');
    assert.ok(code.includes('CONNECTRA_INPUT_CSV') && code.includes(data.practice.group),id);
    assert.ok(data.practice.records>0 && data.practice.inputs.length>0,id);
    assert.ok(!fs.existsSync('public/notebooks/projects/'+id+'.ipynb'));
    assert.ok(data.guide.source.url?.startsWith('https://'),id);
  }
  assert.equal(new Set(rows.map(r=>JSON.stringify(r.data.guide.rubric))).size,260);
});
test('each Academy module exposes its credited video and its own downloadable lab',()=>{
  const media=Object.values(require('../content/module-resources.json'));
  assert.equal(media.length,18);assert.equal(new Set(media.map(m=>m.notebook)).size,18);
  for(const m of media){assert.match(m.url,/^https:/);assert.ok(fs.existsSync('public/notebooks/'+m.notebook+'.ipynb'))}
});
test('published catalog stays authoritative, legacy renderer is not served',()=>{assert.ok(!fs.existsSync('app/catalog-loader.tsx'));assert.ok(!fs.existsSync('content/catalog.html'));assert.ok(!fs.existsSync('public/js/app.js'));assert.match(fs.readFileSync('lib/catalog.ts','utf8'),/NODE_ENV!=='production'/);assert.match(fs.readFileSync('lib/catalog.ts','utf8'),/published:true/);assert.match(fs.readFileSync('app/projects/[id]/notebook/route.ts','utf8'),/getProject\(id\)/)});
test('payments opt-in and no hardcoded currency claims on public pages',()=>{assert.match(fs.readFileSync('lib/operator.ts','utf8'),/BILLING_ENABLED/);for(const p of ['app/page.tsx','app/courses/page.tsx'])assert.doesNotMatch(fs.readFileSync(p,'utf8'),/\$29|\$49|\$59|BDT\s*[0-9]/)});
test('catalog upgrade only overwrites matching original data, preserving published and position',()=>{const f=require('../content/original-fingerprints.json');assert.equal(Object.keys(f).length,260);assert.ok(rows.every(r=>/^[a-f0-9]{64}$/.test(f[r.id])));assert.match(fs.readFileSync('scripts/upgrade-catalog.cjs','utf8'),/h!==original\[r.id\]/);assert.match(fs.readFileSync('scripts/upgrade-catalog.cjs','utf8'),/data:\{data:r.data\}/)});
