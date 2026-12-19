import {standaloneProduct} from '../_lib/catalog.js';
export const onRequest=context=>standaloneProduct(context,new URL(context.request.url).pathname.replace(/^\/products\/|\/$/g,''));
