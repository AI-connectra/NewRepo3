const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ts=require('typescript');

function loadAuth(session,adminIds=''){
 const calls=[];
 const mod={exports:{}};
 const source=ts.transpileModule(fs.readFileSync('lib/auth.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 vm.runInNewContext(source,{module:mod,exports:mod.exports,URL,process:{env:{ADMIN_USER_IDS:adminIds}},require:()=>({auth:{api:{getSession:async options=>{calls.push(options);return session;}}}})});
 return {...mod.exports,calls};
}

test('authentication requires a validated session, regardless of bearer claims',async()=>{
 const auth=loadAuth(null);
 assert.equal(await auth.identity(new Request('http://localhost/api/student',{headers:{Authorization:'Bearer forged-admin-id'}})),null);
});

test('session validation receives the request cookies',async()=>{
 const user={id:'student-1',email:'student@example.invalid'};
 const auth=loadAuth({user});
 const req=new Request('http://localhost/api/student',{headers:{Cookie:'better-auth.session_token=signed-cookie'}});
 assert.equal((await auth.identity(req)).user,user);
 assert.equal(auth.calls[0].headers,req.headers);
});

test('administrator access requires an exact user ID in the server allowlist',async()=>{
 const user={id:'student-1'};
 assert.equal(await loadAuth({user},'student-10').admin(new Request('http://localhost/api/admin/projects')),null);
 assert.equal(await loadAuth({user}).admin(new Request('http://localhost/api/admin/projects')),null);
 assert.equal((await loadAuth({user},'other, student-1 ').admin(new Request('http://localhost/api/admin/projects'))).user,user);
});

test('cross-origin cookie mutations are rejected before session lookup',async()=>{
 const auth=loadAuth({user:{id:'student-1'}});
 for(const method of ['POST','PUT','DELETE','PATCH']){
  assert.equal(await auth.identity(new Request('https://app.example/api/student',{method,headers:{Origin:'https://attacker.example'}})),null);
 }
 assert.equal(auth.calls.length,0);
 assert.ok(await auth.identity(new Request('https://app.example/api/student',{method:'POST',headers:{Origin:'https://app.example'}})));
});
