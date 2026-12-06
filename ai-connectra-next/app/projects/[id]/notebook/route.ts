import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import catalogFiles from '@/content/notebooks/project-index.json';
import {getProject} from '@/lib/catalog';import {getGuide} from '@/lib/guide';import methods from '@/content/notebooks/methods.json';import {getSessionUser,hasProjectAccess} from '@/lib/access';
export const dynamic='force-dynamic';
export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){const {id}=await params;if(!/^[-a-z0-9_]{1,100}$/.test(id))return Response.json({error:'Not found'},{status:404});let p;try{p=await getProject(id)}catch{return Response.json({error:'Catalog unavailable'},{status:503})}const g=getGuide(p?.data.guide);if(!p||!g)return Response.json({error:'Notebook unavailable'},{status:404});const user=await getSessionUser(req.headers);if(!await hasProjectAccess(p,user?.id))return Response.json({error:'Active subscription required to download this project notebook.'},{status:403});const recipe = Object.hasOwn(catalogFiles,id) ? catalogFiles[id as keyof typeof catalogFiles] : null;
if (recipe && g.notebook.project_file === id && p.data.practice && g.notebook.id===recipe.family) {
  try {
    const file = await readFile(join(process.cwd(),'content','notebooks','projects',id+'.ipynb'),'utf8');
    if (createHash('sha256').update(file).digest('hex') !== recipe.digest)
      return Response.json({error:'Project notebook revision is unavailable'},{status:503});
    return new Response(file,{headers:{'Content-Type':'application/x-ipynb+json','Content-Disposition':`attachment; filename="${id}.ipynb"`,'Cache-Control':'private, no-store'}});
  } catch { return Response.json({error:'Project starter unavailable'},{status:503}); }
}
const base=methods[g.notebook.id as keyof typeof methods];if(!base)return Response.json({error:'Notebook unavailable'},{status:404});const md=(s:string,id:string)=>({cell_type:'markdown',metadata:{},id,source:s.split('\n').map((l,i,a)=>i===a.length-1?l:l+'\n')});const notebook={...base,cells:[md(`# ${p.data.title}\n\n**Draft exercise — teaching data, not a validated domain implementation.**\n\n## Research question\n${g.research_question}\n\n## Intended data\n${g.dataset}\n\n## Baseline\n${g.baseline}\n\n## Validation\n${g.validation}\n\n## Evaluation\n${g.evaluation}`,'project-overview'),...base.cells.filter(c=>c.cell_type==='code'),md('## Adaptation checklist\n'+g.implementation.map(s=>'- '+s).join('\n')+'\n\n## Deliverables\n'+g.deliverables.map(s=>'- '+s).join('\n')+'\n\nDo not cite teaching output as results for this project.','project-checklist')]};return new Response(JSON.stringify(notebook,null,2),{headers:{'Content-Type':'application/x-ipynb+json','Content-Disposition':`attachment; filename="${id}.ipynb"`,'Cache-Control':'private, no-store'}})}
