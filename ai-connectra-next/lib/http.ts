export const fail=(error:string,status=400)=>Response.json({error},{status});
export const text=(x:unknown,max=2000):x is string=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
export async function body(req:Request){const raw=await req.text();if(raw.length>200000)throw Error('Payload too large');return JSON.parse(raw);}
