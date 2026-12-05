import {admin} from '@/lib/auth';
export async function POST(req:Request){
 if(!await admin(req))return Response.json({error:'Forbidden'},{status:403});
 return Response.json({error:'Image storage is not configured. Neon stores application data; configure an object storage provider for image uploads.'},{status:503});
}
