// brand.astrale.ai: static files only, built by `pnpm brand:site` into ./dist, which the deploy
// command names. Deployed by Cloudflare Workers Builds when the brand changes on main (see
// brand/README.md). A plain object: `cf` runs through npx, so nothing here can import it.
export default {
  worker: {
    name: 'astrale-brand',
    compatibilityDate: '2026-10-01',
    assets: { notFoundHandling: '404-page' },
    domains: ['brand.astrale.ai'],
    workersDev: false,
    previewUrls: false,
  },
}
