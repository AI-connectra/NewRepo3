import {stripe} from '@/lib/billing';

export type ProjectPrice={label:string;duration:string};

export async function getProjectPrice():Promise<ProjectPrice|null>{
 const priceId=process.env.STRIPE_PRICE_ID;
 if(!priceId)return null;
 try{
  const price=await stripe('prices/'+encodeURIComponent(priceId));
  if(price.active!==true||price.type!=='recurring'||!price.recurring?.interval||typeof price.unit_amount!=='number'||!price.currency)return null;
  const interval=price.recurring.interval as string;
  const count=Number(price.recurring.interval_count)||1;
  const formatter=new Intl.NumberFormat('en',{style:'currency',currency:String(price.currency).toUpperCase()});
  const unit=count===1?interval:`${count} ${interval}s`;
  return {label:`${formatter.format(price.unit_amount/100)} / ${unit}`,duration:`Access to the selected project renews every ${unit} while the subscription is active.`};
 }catch{return null;}
}
