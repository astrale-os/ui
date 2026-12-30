import { Resvg } from '@resvg/resvg-js'
import assert from 'node:assert/strict'
import test from 'node:test'

import {
  brandColors,
  logoFileName,
  logoSettings,
  logoSvg,
  tileSvg,
} from '../packages/ui/src/brand/geometry.ts'
import { checkIcons } from './build.mjs'
import { iconSet } from './icons.mjs'
import { ICNS_TYPES, icns, ico, png } from './raster.mjs'

test('the committed icon set is drawn from the current geometry and colors', async () => {
  assert.deepEqual(await checkIcons(), [])
})

test('the logo keeps its safety orange on light and dark surfaces, and its name follows', () => {
  for (const [color, ink] of [
    ['light', '#14171D'],
    ['dark', '#FFFFFF'],
  ]) {
    const svg = logoSvg({ lockup: 'horizontal', color })
    assert.doesNotMatch(svg, /gradient/iu)
    assert.equal(svg.match(new RegExp(`fill="${brandColors.orange}"`, 'gu')).length, 1)
    assert.match(svg, new RegExp(`fill="${ink}"`, 'u'))
    // The files published before the safety orange keep the gradient.
    const before = logoSvg({ lockup: 'horizontal', color, gradient: true })
    assert.equal(before.match(/<stop /gu).length, logoSettings.gradient.length)
    assert.equal(before.match(/fill="url\(#astrale-gradient\)"/gu).length, 1)
  }
  assert.doesNotMatch(
    logoSvg({ lockup: 'horizontal', color: 'black', gradient: true }),
    /gradient/iu,
  )
  assert.throws(() => logoSvg({ lockup: 'symbol', color: 'light', background: 'night' }))
  assert.throws(() => logoSvg({ lockup: 'symbol', color: 'dark', background: 'white' }))
  assert.equal(logoFileName('symbol', 'dark', 'night'), 'astrale-symbol-orange-on-night')
  assert.equal(logoFileName('symbol', 'dark', 'night', true), 'astrale-symbol-gradient-on-night')
  assert.equal(logoFileName('stacked', 'dark', 'transparent'), 'astrale-stacked-dark')
})

test('a favicon is the white symbol on safety orange, with a smaller disc', () => {
  const favicon = tileSvg({
    size: 64,
    color: 'white',
    background: 'orange',
    radius: 0.225,
    glyph: 0.68,
    favicon: true,
  })
  assert.match(
    favicon,
    new RegExp(`<rect [^>]*fill="${brandColors.orange}"/><path fill="#FFFFFF"`, 'u'),
  )
  const disc = logoSettings.symbol.faviconDisc
  assert.match(favicon, new RegExp(`M${50 - disc} 50A${disc} ${disc} `, 'u'))
  assert.throws(() =>
    tileSvg({ size: 64, color: 'light', background: 'orange', radius: 0, glyph: 0.6 }),
  )
  const app = tileSvg({ size: 64, color: 'white', background: 'gradient', radius: 0, glyph: 0.6 })
  assert.match(app, /<linearGradient [^>]*>.*<rect [^>]*fill="url\(#astrale-gradient\)"/u)
  assert.throws(() =>
    tileSvg({ size: 64, color: 'dark', background: 'gradient', radius: 0, glyph: 0.6 }),
  )
})

test('a development icon is the production one on violet, and stays out of the public kit', () => {
  const tile = (background) =>
    tileSvg({ size: 64, color: 'white', background, radius: 0.225, glyph: 0.68, favicon: true })
  assert.equal(tile('violet'), tile('orange').replace(brandColors.orange, brandColors.violet))
  assert.throws(() =>
    tileSvg({ size: 64, color: 'violet', background: 'night', radius: 0, glyph: 0.6 }),
  )
  assert.throws(() =>
    tileSvg({ size: 64, color: 'dark', background: 'violet', radius: 0, glyph: 0.6 }),
  )
  const folders = (options) => new Set(iconSet(options).map((file) => file.path.split('/')[0]))
  assert.ok(folders().has('tile-violet'))
  for (const options of [{ site: true }, { v3: true }, { v2: true }, { legacy: true }]) {
    assert.ok(!folders(options).has('tile-violet'))
  }
})

test('the name is the Lexend outline thinned by the trim in the settings', () => {
  const bounds = (legacy) =>
    new Resvg(logoSvg({ lockup: 'wordmark', color: 'black', padding: 10, legacy })).getBBox()
  const before = bounds(true)
  const after = bounds(false)
  // The bottom and right edges are rounded letters, which a trim moves by exactly its width.
  const trim = logoSettings.name.trim / logoSettings.name.scale
  const bottom = before.y + before.height - (after.y + after.height)
  const right = before.x + before.width - (after.x + after.width)
  assert.ok(Math.abs(bottom - trim) < 0.05, `bottom edge moved by ${bottom}, not ${trim}`)
  assert.ok(Math.abs(right - trim) < 0.05, `right edge moved by ${right}, not ${trim}`)
})

test('an inlined logo takes the text color of its page', () => {
  const svg = logoSvg({ lockup: 'horizontal', color: 'currentColor' })
  assert.equal(svg.match(/fill="currentColor"/gu)?.length, 2)
  assert.doesNotMatch(svg, /<rect/u)
  const themed = logoSvg({ lockup: 'horizontal', color: 'themed' })
  assert.equal(themed.match(/fill="currentColor"/gu)?.length, 1)
  assert.equal(themed.match(new RegExp(`fill="${brandColors.orange}"`, 'gu'))?.length, 1)
})

test('a logo never vanishes into its background', () => {
  assert.throws(
    () => logoSvg({ lockup: 'symbol', color: 'blue', background: 'black' }),
    /contrast/u,
  )
  assert.throws(
    () => logoSvg({ lockup: 'symbol', color: 'black', background: 'blue' }),
    /contrast/u,
  )
  assert.throws(() => logoSvg({ lockup: 'symbol', color: 'white', background: 'white' }))
  assert.throws(() =>
    tileSvg({ size: 64, color: 'blue', background: 'blue', radius: 0, glyph: 0.6 }),
  )
  assert.match(
    logoSvg({ lockup: 'horizontal', color: 'blue' }),
    /^<svg [^>]*><path fill="#003B82"/u,
  )
  assert.match(
    logoSvg({ lockup: 'symbol', color: 'white', background: 'black' }),
    /<rect width="140.28" height="140.28" fill="#000000"\/>/u,
  )
})

test('a symbol icon has no tile, so the client surface shows through', () => {
  const svg = tileSvg({
    size: 64,
    color: 'white',
    background: 'transparent',
    radius: 0,
    glyph: 0.875,
  })
  assert.doesNotMatch(svg, /<rect/u)
  assert.match(svg, /^<svg [^>]*viewBox="0 0 64 64"[^>]*><path fill="#FFFFFF"/u)
})

test('a tile centres the bounds of its symbol, or raises it toward its ring', () => {
  // Where a tile puts a point of the design square, from its transform.
  const place = (optical) => {
    const svg = tileSvg({
      size: 1024,
      color: 'dark',
      background: 'night',
      radius: 0.225,
      glyph: 0.74,
      inset: 100,
      optical,
    })
    const [, , y, scale] = svg
      .match(/translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+)\)/u)
      .map(Number)
    return (point) => y + point * scale
  }
  // The bounds run from 5.98 to 86.12; the ring is centred on 50.
  assert.ok(Math.abs(place(0)((5.98 + 86.12) / 2) - 512) < 0.02)
  assert.ok(Math.abs(place(1)(50) - 512) < 0.02)
  assert.ok(Math.abs(place(0.5)(50) - 512 - ((50 - 46.05) / 2) * 6.9544) < 0.02)
})

test('brand.astrale.ai /v2/ differs from /v3/ only in the night macOS icon', () => {
  const inputs = (set) => new Map(set.map((file) => [file.path, file.input]))
  const v3 = inputs(iconSet({ v3: true }))
  const v2 = inputs(iconSet({ v2: true }))
  assert.deepEqual([...v2.keys()], [...v3.keys()])
  const changed = [...v3.keys()].filter((file) => v3.get(file) !== v2.get(file))
  assert.deepEqual(changed, ['tile-night/icon.png', 'tile-night/icon.icns'])
})

test('the current set adds the orange and gradient tiles, and keeps the blue and black ones', () => {
  const inputs = (set) => new Map(set.map((file) => [file.path, file.input]))
  const now = inputs(iconSet())
  const v3 = inputs(iconSet({ v3: true }))
  for (const file of v3.keys()) {
    if (/^(tile-blue|tile-black|symbol-blue|symbol-white)\//u.test(file)) {
      assert.equal(now.get(file), v3.get(file), file)
    }
  }
  assert.ok(now.has('tile-orange/favicon.svg'))
  assert.ok(!now.has('tile-gradient/icon.icns'))
  assert.ok(inputs(iconSet({ site: true })).has('tile-gradient/icon.icns'))
  assert.ok(!now.has('tile-night/icon.icns'))
  // The desktop app's icon: the safety orange on white, with an edge that shows on a white window.
  assert.match(now.get('tile-white/icon.png'), /fill="#FFFFFF"\/><rect [^>]*stroke="#DFE0E5"/u)
  assert.match(now.get('tile-white/icon.png'), /<path fill="#FF5F00"/u)
  assert.doesNotMatch(now.get('tile-white/favicon.svg'), /stroke/u)
  assert.ok(!now.has('symbol-gradient/favicon.svg'))
})

test('ICO and ICNS files hold the PNG images they declare', () => {
  const svg = tileSvg({ size: 64, color: 'white', background: 'blue', radius: 0.2, glyph: 0.6 })
  const images = [16, 32].map((side) => png(svg, side))
  const icon = ico(images)
  assert.equal(icon.readUInt16LE(2), 1)
  assert.equal(icon.readUInt16LE(4), 2)
  assert.equal(icon.readUInt8(6), 16)
  assert.equal(icon.readUInt32LE(6 + 12), 6 + 16 * 2)

  const sides = [...new Set(ICNS_TYPES.map(([, side]) => side))]
  const apple = icns(new Map(sides.map((side) => [side, png(svg, side)])))
  assert.equal(apple.toString('latin1', 0, 4), 'icns')
  assert.equal(apple.readUInt32BE(4), apple.length)
  const types = []
  for (let offset = 8; offset < apple.length; offset += apple.readUInt32BE(offset + 4)) {
    const type = apple.toString('latin1', offset, offset + 4)
    types.push(type)
    // Each element is a whole PNG of the side its type declares (its IHDR width).
    const side = ICNS_TYPES.find(([candidate]) => candidate === type)[1]
    assert.equal(apple.readUInt32BE(offset + 8 + 16), side)
  }
  assert.deepEqual(
    types,
    ICNS_TYPES.map(([type]) => type),
  )
})
