import { tileSvg } from '../packages/ui/src/brand/geometry.ts'
import { ICNS_TYPES, icns, ico, png } from './raster.mjs'

/*
 * The icon set published under `@astrale-os/ui/brand/icons/`: one folder per tile, each holding the
 * favicons, touch and PWA icons an app serves itself. Apps copy these files at build time.
 *
 * - `tile-blue/`: the white symbol on the brand blue, the icon of the Astrale apps.
 * - `tile-black/`: the white symbol on black, the icon of the back-office.
 * - `symbol-blue/`, `symbol-white/`: the bare symbol on a transparent background, for a client that
 *   draws the icon on its own surface and picks it by theme (MCP `icons[].theme`): blue on light
 *   surfaces, white on dark ones.
 * - `symbol-orange/`: the symbol in safety orange, transparent, for light and dark surfaces alike.
 * - `tile-orange/`: the white symbol on safety orange, with the smaller favicon disc: the favicon,
 *   touch and PWA icon of astrale.ai and of the Astrale applications.
 * - `tile-violet/`: the same tile on violet, the icon of an application running in development. It is
 *   an internal mark, so brand.astrale.ai does not publish it (`packageOnly`).
 * - `tile-night/`: the orange symbol on the navy of the dark site.
 * - `tile-white/`: the orange symbol on white. Its macOS icon is the desktop app's, with a larger
 *   symbol and a hairline edge (`MACOS_WHITE`). The package leaves this tile out, for its size.
 * - `tile-gradient/`: the white symbol on the traditional orange gradient. A gradient compresses badly as PNG, so this
 *   tile is published on brand.astrale.ai only (`siteOnly`): in the package it would take it over its
 *   size limit.
 */

/** Favicons and PWA icons: a rounded tile, legible on any tab or home screen. */
const FAVICON = { radius: 0.225, glyph: 0.68 }
/** The iOS touch icon is full bleed: iOS rounds it itself. */
const TOUCH = { radius: 0, glyph: 0.6 }
/** The macOS app icon: an 824px tile on Apple's 1024px grid. */
const MACOS = { radius: 0.225, glyph: 0.6, inset: 100 }
/**
 * The macOS icon of the gradient tile, and of the night one before the safety orange: the symbol fills 74% of the tile, as the marks of
 * the apps beside it in the Dock do, and is raised halfway to its ring so it looks centred. It was
 * drawn as `MACOS` until December 2026.
 */
const MACOS_NIGHT = { ...MACOS, glyph: 0.74, optical: 0.5 }
/** The desktop app's macOS icon, on the white tile: the same, with an edge that shows on white. */
const MACOS_WHITE = { ...MACOS_NIGHT, edge: '#DFE0E5' }

const FAVICON_SIDES = [16, 32, 48, 96, 192, 512]

/** The bare symbol: no tile, so it fills most of its square, with a margin for antialiasing. */
const SYMBOL = { radius: 0, glyph: 0.875 }

const symbols = [
  { folder: 'symbol-blue', color: 'blue' },
  { folder: 'symbol-white', color: 'white' },
  { folder: 'symbol-orange', color: 'light' },
]

const tiles = [
  { folder: 'tile-blue', color: 'white', background: 'blue', macos: MACOS },
  { folder: 'tile-black', color: 'white', background: 'black', macos: null },
  { folder: 'tile-orange', color: 'white', background: 'orange', macos: null, favicon: true },
  {
    folder: 'tile-violet',
    color: 'white',
    background: 'violet',
    macos: null,
    favicon: true,
    packageOnly: true,
  },
  { folder: 'tile-night', color: 'dark', background: 'night', macos: null },
  { folder: 'tile-white', color: 'light', background: 'white', macos: MACOS_WHITE },
  {
    folder: 'tile-gradient',
    color: 'white',
    background: 'gradient',
    macos: MACOS_NIGHT,
    siteOnly: true,
  },
]

/**
 * The set before the safety orange, which brand.astrale.ai still serves under `/v2/` and `/v3/`:
 * the symbol in its gradient, and the desktop app's macOS icon on the night tile.
 */
const gradientSymbols = [
  { folder: 'symbol-blue', color: 'blue' },
  { folder: 'symbol-white', color: 'white' },
  // A gradient compresses badly as PNG: without its 512px file the package stayed under its limit.
  { folder: 'symbol-gradient', color: 'light', sides: FAVICON_SIDES.filter((side) => side < 512) },
]
const gradientTiles = [
  { folder: 'tile-blue', color: 'white', background: 'blue', macos: MACOS },
  { folder: 'tile-black', color: 'white', background: 'black', macos: null },
  { folder: 'tile-night', color: 'dark', background: 'night', macos: MACOS_NIGHT },
]

/** The folders of the logo until December 2026, which brand.astrale.ai still serves under `/v1/`. */
const LEGACY_FOLDERS = ['tile-blue', 'tile-black', 'symbol-blue', 'symbol-white']

/**
 * Every file of the set, with what it is drawn from (`input`, to detect a stale set without
 * rendering) and how to render it. `legacy` is the set of the logo until December 2026; `v3` the set
 * before the safety orange, which brand.astrale.ai publishes under `/v3/`; and `v2` the one under
 * `/v2/`, the same with every macOS icon drawn as `MACOS`. `site` adds the tiles published on
 * brand.astrale.ai only, and leaves out those published in the package only.
 */
export function iconSet({ legacy = false, v2 = false, v3 = false, site = false } = {}) {
  const files = []
  const gradient = v2 || v3
  const included = ({ folder, siteOnly = false, packageOnly = false }) =>
    (!legacy || LEGACY_FOLDERS.includes(folder)) && (site ? !packageOnly : !siteOnly)
  const tileList = gradient || legacy ? gradientTiles : tiles
  const symbolList = gradient || legacy ? gradientSymbols : symbols
  for (const { folder, color, background, macos, favicon: small = false } of tileList.filter(
    included,
  )) {
    const drawn = { favicon: small, legacy, gradient }
    const favicon = tileSvg({ size: 64, color, background, ...FAVICON, ...drawn })
    files.push({
      path: `${folder}/favicon.svg`,
      input: favicon,
      render: () => Buffer.from(favicon),
    })
    for (const side of FAVICON_SIDES) {
      files.push({
        path: `${folder}/favicon-${side}.png`,
        input: `${favicon}png:${side}`,
        render: () => png(favicon, side),
      })
    }
    files.push({
      path: `${folder}/favicon.ico`,
      input: `${favicon}ico:16,32,48`,
      render: () => ico([16, 32, 48].map((side) => png(favicon, side))),
    })
    const touch = tileSvg({ size: 180, color, background, ...TOUCH, ...drawn })
    files.push({
      path: `${folder}/apple-touch-icon.png`,
      input: `${touch}png:180`,
      render: () => png(touch, 180),
    })
    if (!macos) continue
    const app = tileSvg({ size: 1024, color, background, ...(v2 ? MACOS : macos), ...drawn })
    files.push({
      path: `${folder}/icon.png`,
      input: `${app}png:1024`,
      render: () => png(app, 1024),
    })
    const sides = [...new Set(ICNS_TYPES.map(([, side]) => side))]
    files.push({
      path: `${folder}/icon.icns`,
      input: `${app}icns:${ICNS_TYPES.map(([type, side]) => `${type}=${side}`).join(',')}`,
      render: () => icns(new Map(sides.map((side) => [side, png(app, side)]))),
    })
  }
  for (const { folder, color, sides = FAVICON_SIDES } of symbolList.filter(included)) {
    const favicon = tileSvg({
      size: 64,
      color,
      background: 'transparent',
      ...SYMBOL,
      legacy,
      gradient,
    })
    files.push({
      path: `${folder}/favicon.svg`,
      input: favicon,
      render: () => Buffer.from(favicon),
    })
    for (const side of sides) {
      files.push({
        path: `${folder}/favicon-${side}.png`,
        input: `${favicon}png:${side}`,
        render: () => png(favicon, side),
      })
    }
    // The only symbol that reads on any browser tab, so the only one browsers ask for as an ICO.
    if (folder !== 'symbol-orange' && folder !== 'symbol-gradient') continue
    files.push({
      path: `${folder}/favicon.ico`,
      input: `${favicon}ico:16,32,48`,
      render: () => ico([16, 32, 48].map((side) => png(favicon, side))),
    })
  }
  return files
}
