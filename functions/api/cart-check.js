import {originFor,validId} from '../_lib/catalog.js';
import {staticCatalog,combine,savedProductsSQL} from '../_lib/static-products.js';
const reply=(status,fields)=>new Response(JSON.stringify(fields),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Cross-Origin-Resource-Policy':'same-origin'}});
async function readItems(request){
 if(!request.body||!/^application\/json(?:;|$)/i.test(request.headers.get('content-type')||'')||Number(request.headers.get('content-length'))>8500)return null;
 const reader=request.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let total=0,text='';
 try{
  for(;;){const {value,done}=await reader.read();if(done)break;if((total+=value.length)>8500){await reader.cancel();return null;}text+=decoder.decode(value,{stream:true});}
  const value=JSON.parse(text+decoder.decode()),ids=new Set();if(Object.keys(value).length!==1||!Array.isArray(value.items)||!value.items.length||value.items.length>100)return null;
  return value.items.every(item=>item&&Object.keys(item).length===3&&typeof item.id==='string'&&/^[a-z][a-z0-9-]{0,119}$/.test(item.id)&&!ids.has(item.id)&&ids.add(item.id)&&Number.isSafeInteger(item.qty)&&item.qty>0&&item.qty<=3&&Number.isSafeInteger(item.halalas)&&item.halalas>0)?value.items:null;
 }catch{return null;}finally{reader.releaseLock();}
}
export async function onRequest({request,env}){
 if(request.method!=='POST')return reply(405,{checked:false});
 const origin=originFor(env);
 if(new URL(request.url).origin!==origin||request.headers.get('Origin')!==origin||!['','same-origin'].includes(request.headers.get('Sec-Fetch-Site')||''))return reply(403,{checked:false});
 if(!env.CATALOG_DB)return reply(503,{checked:false});
 const items=await readItems(request);if(!items)return reply(400,{checked:false});
 try{
  const [{products,picker},{results}]=await Promise.all([staticCatalog(request,env),env.CATALOG_DB.prepare(savedProductsSQL).all()]);
  const saved=new Map(results.map(p=>[p.id,p]));
  const publicRows=[...products.map(p=>combine(p,saved.get(p.id))),...picker.map(p=>combine(p,saved.get(p.id))),...results.filter(p=>validId(p.id))];
  const available=new Map(publicRows.filter(p=>p.visible&&!p.archived&&!p.stock).map(p=>[p.id,p]));
  for(const item of items){
   const p=available.get(item.id);
   if(!p||item.qty>(item.id==='tay-p-62a18ff4e7'?3:1)||(!p.picker&&p.price_halalas!==item.halalas))return reply(409,{checked:true,cartChanged:true});
  }
  return reply(200,{checked:true,cartChanged:false});
 }catch{return reply(503,{checked:false});}
}
