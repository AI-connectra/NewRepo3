export function safeAuthReturn(raw:string | null | undefined):string{
 if(!raw||!raw.startsWith('/')||raw.startsWith('//')||raw.includes('\\')||/[\u0000-\u001f]/.test(raw))return '/student';
 try{
  const url=new URL(raw,'https://aiconnectra.local');
  if(url.origin!=='https://aiconnectra.local'||url.pathname==='/login'||url.pathname.startsWith('/api/'))return '/student';
  return url.pathname+url.search+url.hash;
 }catch{return '/student';}
}
