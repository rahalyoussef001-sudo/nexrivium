import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ redirect, url }) => {
  return redirect(`/${url.search}`, 301);
};
