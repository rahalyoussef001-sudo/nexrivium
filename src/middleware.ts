import { defineMiddleware } from 'astro:middleware';
import { commercialRel, isCommercialLink } from './lib/commercial-links';

// Stream the public HTML so stored content and component links are qualified
// before crawlers receive them, without buffering pages or relying on JavaScript.
export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  if (context.url.pathname.startsWith('/api/') || context.url.pathname.startsWith('/admin')
      || !response.headers.get('content-type')?.includes('text/html') || !response.body) {
    return response;
  }
  return new HTMLRewriter().on('a[href]', {
    element(element) {
      if (isCommercialLink(element.getAttribute('href') || '', context.url.href)
          || element.hasAttribute('data-offer-id') || element.hasAttribute('data-tracking-slug')) {
        element.setAttribute('rel', commercialRel(element.getAttribute('rel')));
      }
    },
  }).transform(response);
});
