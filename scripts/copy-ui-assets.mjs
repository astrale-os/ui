import { cp, mkdir, readFile, writeFile } from 'node:fs/promises'

const root = new URL('../packages/ui/', import.meta.url)
const dist = new URL('dist/', root)

await mkdir(new URL('presets/', dist), { recursive: true })
await cp(new URL('src/theme/preflight.css', root), new URL('preflight.css', dist))
await cp(new URL('src/theme/reset.css', root), new URL('reset.css', dist))
await cp(new URL('src/theme/tailwind.css', root), new URL('tailwind.css', dist))
await cp(new URL('src/theme/tokens.css', root), new URL('tokens.css', dist))
await cp(new URL('src/theme/shadcn-tailwind.css', root), new URL('shadcn-tailwind.css', dist))
for (const preset of ['astrale', 'compact', 'expressive']) {
  await cp(new URL(`src/theme/presets/${preset}.css`, root), new URL(`presets/${preset}.css`, dist))
}
// Presets reference their webfonts as `../fonts/…`, which resolves the same from `src/theme/presets/`
// and from `dist/presets/`. No preset loads Hanken Grotesk, the Spatial theme's typeface, any more:
// its files stay in the sources, where `pnpm fonts:build` inlines them, and the package ships it
// only inlined in `fonts/hanken-grotesk-inline`, with its license, under the 500 kB size limit.
const sourceOnly = /\/hanken-grotesk(?:-latin(?:-ext)?-wght-normal\.woff2|\.css)$/u
await cp(new URL('src/theme/fonts/', root), new URL('fonts/', dist), {
  recursive: true,
  filter: (source) => !sourceOnly.test(source),
})
// The brand icon set (`pnpm brand:build`), without its manifest, which only `brand:check` reads, nor the
// macOS icon of the night tile: its gradient weighs 260 kB, half the size limit of the package. An
// application that needs it takes it from brand.astrale.ai or from this repository.
const unpublished = ['manifest.json', 'tile-night/icon.icns', 'tile-night/icon.png']
await cp(new URL('src/brand/icons/', root), new URL('brand/icons/', dist), {
  recursive: true,
  filter: (source) => !unpublished.some((file) => source.endsWith(file)),
})

// `source.css` is published with what it imports next to it: the animation vocabulary the
// precompiled theme was built with (its package exports the stylesheet under the `style` condition
// only, which Node cannot resolve), and the package's sources relative to itself: the TypeScript
// under `src/` here, the compiled modules once published.
await cp(
  new URL('node_modules/tw-animate-css/dist/tw-animate.css', root),
  new URL('tw-animate.css', dist),
)
const published = [
  ["@import 'tw-animate-css';", "@import './tw-animate.css';"],
  ["@source '../**/*.{ts,tsx}';", "@source './**/*.js';"],
]
let source = await readFile(new URL('src/theme/source.css', root), 'utf8')
for (const [local, shipped] of published) {
  if (!source.includes(local)) throw new Error(`source.css must declare ${local}`)
  source = source.replace(local, shipped)
}
await writeFile(new URL('source.css', dist), source)
