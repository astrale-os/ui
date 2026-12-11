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

test('the logo keeps its gradient on light and dark surfaces, and its name follows', () => {
  for (const [color, ink] of [
    ['light', '#14171D'],
    ['dark', '#FFFFFF'],
  ]) {
    const svg = logoSvg({ lockup: 'horizontal', color })
    assert.equal(svg.match(/<stop /gu).length, logoSettings.gradient.length)
    assert.equal(svg.match(/fill="url\(#astrale-gradient\)"/gu).length, 1)
    assert.match(svg, new RegExp(`fill="${ink}"`, 'u'))
  }
  assert.doesNotMatch(logoSvg({ lockup: 'horizontal', color: 'black' }), /gradient/iu)
  assert.throws(() => logoSvg({ lockup: 'symbol', color: 'light', background: 'night' }))
  assert.throws(() => logoSvg({ lockup: 'symbol', color: 'dark', background: 'white' }))
  assert.equal(logoFileName('symbol', 'dark', 'night'), 'astrale-symbol-gradient-on-night')
  assert.equal(logoFileName('stacked', 'dark', 'transparent'), 'astrale-stacked-dark')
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
  assert.equal(themed.match(/fill="url\(#astrale-gradient\)"/gu)?.length, 1)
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

test('brand.astrale.ai /v2/ differs from the current set only in the night macOS icon', () => {
  const inputs = (set) => new Map(set.map((file) => [file.path, file.input]))
  const now = inputs(iconSet())
  const before = inputs(iconSet({ v2: true }))
  assert.deepEqual([...before.keys()], [...now.keys()])
  const changed = [...now.keys()].filter((file) => now.get(file) !== before.get(file))
  assert.deepEqual(changed, ['tile-night/icon.png', 'tile-night/icon.icns'])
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
