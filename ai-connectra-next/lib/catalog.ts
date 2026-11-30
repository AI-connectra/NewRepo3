import 'server-only';
import {db} from './db';
import seed from '@/content/projects.json';
export type ProjectData = { title:string; summary?:string; difficulty?:string; duration?:string; ai_technique?:string; hardware_target?:string; tech_stack?:string[]; [key:string]:unknown };
export type Project = {id:string;discipline:string;position:number;data:ProjectData};
export const disciplines = {eee:'Electrical Engineering',ece:'Telecommunications',civil:'Civil Engineering',agriculture:'Agriculture',business:'Business & Finance',healthcare:'Healthcare',cs:'Computer Science',mechanical:'Mechanical Engineering',environment:'Environmental Science',education:'Education'} as const;
export async function getCatalog():Promise<{rows:Project[];preview:boolean;error:boolean}>{
 if(process.env.CATALOG_PREVIEW==='1' && process.env.NODE_ENV!=='production')return {rows:seed as unknown as Project[],preview:true,error:false};
 try{const rows=await db.project.findMany({where:{published:true},orderBy:[{discipline:'asc'},{position:'asc'},{id:'asc'}],select:{id:true,discipline:true,position:true,data:true}});return {rows:rows as unknown as Project[],preview:false,error:false};}catch{return {rows:[],preview:false,error:true};}
}
export async function getProject(id:string):Promise<Project|null>{if(process.env.CATALOG_PREVIEW==='1'&&process.env.NODE_ENV!=='production')return (seed.find(p=>p.id===id) as unknown as Project)||null;const p=await db.project.findFirst({where:{id,published:true},select:{id:true,discipline:true,position:true,data:true}});return p as unknown as Project|null;}
