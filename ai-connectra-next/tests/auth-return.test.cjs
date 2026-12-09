const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ts=require('typescript');

const source=fs.readFileSync(require('node:path').join(__dirname,'../lib/auth-return.ts'),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const authExports={};
vm.runInNewContext(js,{exports:authExports,URL});

test('login returns only to same-site pages',()=>{
 assert.equal(authExports.safeAuthReturn('/pricing?project=eee-04'),'/pricing?project=eee-04');
 assert.equal(authExports.safeAuthReturn('/student?project=eee-04'),'/student?project=eee-04');
 for(const unsafe of ['//evil.example','/\\evil.example','/login','/api/auth/sign-out','https://evil.example']){
  assert.equal(authExports.safeAuthReturn(unsafe),'/student');
 }
});
