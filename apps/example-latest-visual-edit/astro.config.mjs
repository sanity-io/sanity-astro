import react from '@astrojs/react'
import vercel from '@astrojs/vercel'
// import netlify from '@astrojs/netlify'
import sanity, {sanityImageService} from '@sanity/astro'
import {defineConfig} from 'astro/config'

// https://astro.build/config
export default defineConfig({
  image: {
    service: sanityImageService(),
  },
  integrations: [
    sanity({
      projectId: 'gvzky3k5', // 'Your ProjectId',
      dataset: 'production',
      // If you are doing static builds you may want opt out of the CDN
      useCdn: false,
      studioBasePath: '/admin',
      // left for reference, out as breaks blue click to visual edit,
      // is now handled automatically between browser and hash
      // studioRouterHistory: 'hash',
      stega: {
        studioUrl: '/admin',
      },
      logClientRequests: 'always',
    }),
    react(),
  ],
  output: 'server',
  // Edge middleware defaults to off and is always locked off while Visual Editing is enabled,
  // keeping middleware and SSR pages in one Node process for perspective sync.
  adapter: vercel({
    middlewareMode:
      process.env.PUBLIC_SANITY_VISUAL_EDITING_ENABLED !== 'true' &&
      process.env.SANITY_ENABLE_EDGE_MIDDLEWARE === 'true'
        ? 'edge'
        : 'classic',
  }),
  // Netlify equivalent (uncomment the `@astrojs/netlify` import above):
  // adapter: netlify({
  //   middlewareMode:
  //     process.env.PUBLIC_SANITY_VISUAL_EDITING_ENABLED !== 'true' &&
  //     process.env.SANITY_ENABLE_EDGE_MIDDLEWARE === 'true'
  //       ? 'edge'
  //       : 'classic',
  // }),
  // Other adapters (e.g. @astrojs/node, @astrojs/cloudflare): configure per adapter docs,
  // keeping middleware and SSR routes in a single runtime whenever Visual Editing is enabled.
  vite: {
    ssr: {
      // See: https://github.com/withastro/astro/issues/9192#issuecomment-1834192321
      external: ['prismjs'],
    },
  },
})
