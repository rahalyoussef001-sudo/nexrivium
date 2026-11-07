import type {APIRoute} from 'astro';
import {endfieldGuidePath,endfieldVisitorLanguage} from '../../lib/endfield-guides';
export const prerender = false;
export const GET: APIRoute = ({request,url}) => {
  const country = request.headers.get('cf-ipcountry') || (request as any).cf?.country || 'XX';
  const language = endfieldVisitorLanguage(country,request.headers.get('accept-language') || '');
  return new Response(null,{status:302,headers:{Location:endfieldGuidePath(language)+url.search,'Cache-Control':'private, no-store',Vary:'CF-IPCountry, Accept-Language'}});
};
