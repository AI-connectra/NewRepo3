import {PutObjectCommand, S3Client} from '@aws-sdk/client-s3';
import {admin} from '@/lib/auth';

export const runtime='nodejs';

function storageConfig(){
 const endpoint=process.env.NEON_STORAGE_ENDPOINT;
 const bucket=process.env.NEON_STORAGE_BUCKET||'project-media';
 const accessKeyId=process.env.NEON_STORAGE_ACCESS_KEY_ID;
 const secretAccessKey=process.env.NEON_STORAGE_SECRET_ACCESS_KEY;
 const publicBase=process.env.NEON_STORAGE_PUBLIC_URL?.replace(/\/$/,'');
 if(!endpoint||!accessKeyId||!secretAccessKey||!publicBase)return null;
 return {endpoint,bucket,publicBase,client:new S3Client({
   endpoint,
   region:process.env.NEON_STORAGE_REGION||'auto',
   forcePathStyle:true,
   credentials:{accessKeyId,secretAccessKey},
 })};
}

export async function POST(req:Request){
 const actor=await admin(req);
 if(!actor)return Response.json({error:'Forbidden'},{status:403});
 const storage=storageConfig();
 if(!storage)return Response.json({error:'Neon Object Storage is not configured.'},{status:503});
 const file=(await req.formData()).get('file');
 if(!(file instanceof File)||file.size>3*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type)){
   return Response.json({error:'Only PNG/JPEG/WebP images up to 3 MB are allowed.'},{status:400});
 }
 const ext:{[key:string]:string}={'image/png':'png','image/jpeg':'jpg','image/webp':'webp'};
 const key=`${actor.user.id}/${crypto.randomUUID()}.${ext[file.type]}`;
 try{
   await storage.client.send(new PutObjectCommand({
     Bucket:storage.bucket,
     Key:key,
     Body:Buffer.from(await file.arrayBuffer()),
     ContentType:file.type,
     CacheControl:'public, max-age=31536000, immutable',
   }));
   const url=`${storage.publicBase}/${key.split('/').map(encodeURIComponent).join('/')}`;
   return Response.json({url,key});
 }catch{
   return Response.json({error:'Neon Object Storage upload failed.'},{status:502});
 }
}
