import {productId} from '../_lib/static-products.js';
export async function onRequest({env,request,params}) {
  const bad = new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
  const [id,position,...rest] = params.path || [];
  if (!env.CATALOG_DB || !['GET','HEAD'].includes(request.method) || !productId(id) || !/^[1-3]$/.test(position) || rest.length) return bad;
  const photo = await env.CATALOG_DB.prepare('SELECT content FROM owner_product_photos b JOIN owner_products p ON p.id=b.product_id WHERE p.visible=1 AND b.product_id=? AND b.position=?').bind(id,Number(position)).first();
  if (!photo) return bad;
  return new Response(request.method === 'HEAD' ? null : Uint8Array.from(photo.content),{headers:{'Content-Type':'image/webp','X-Content-Type-Options':'nosniff','Cache-Control':'no-store','Cross-Origin-Resource-Policy':'same-origin'}});
}
