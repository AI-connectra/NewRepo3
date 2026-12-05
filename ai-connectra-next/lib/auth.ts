import {auth} from '@/lib/better-auth';
export async function identity(req:Request){
 const origin=req.headers.get('origin');
 if(!['GET','HEAD','OPTIONS'].includes(req.method)&&origin&&origin!==new URL(req.url).origin)return null;
 const session=await auth.api.getSession({headers:req.headers});
 return session?{user:session.user}:null;
}
export async function admin(req:Request){const a=await identity(req);return a&&process.env.ADMIN_USER_IDS?.split(',').map(x=>x.trim()).includes(a.user.id)?a:null;}
