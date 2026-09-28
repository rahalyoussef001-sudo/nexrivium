// @ts-check
import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default {
  site: 'https://nexrivium.com',
  output: 'server',
  adapter: cloudflare({
    // Pas de traitement d'image via Cloudflare Images (on sert des <img> statiques / R2)
    imageService: 'passthrough',
  }),
  build: {
    inlineStylesheets: 'always',
  },
  image: {
    // Images distantes autorisées (avant migration vers /wp-content local)
    remotePatterns: [{ protocol: 'https' }],
  },
  vite: {
    optimizeDeps: {
      include: ['picomatch', 'tiny-inflate'],
    },
  },
};
