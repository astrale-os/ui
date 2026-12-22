import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'

import { renderGeistFontFace, renderHankenGroteskFontFace } from './build-inline-fonts.mjs'

const packageRoot = 'packages/ui'
const forbiddenRuntimeDependencies = [
  'shadcn',
  'radix-ui',
  'recharts',
  'react-day-picker',
  'embla-carousel-react',
  'react-hook-form',
  'sonner',
  'next-themes',
]

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  return (
    await Promise.all(
      entries.map((entry) => {
        const target = path.join(directory, entry.name)
        if (
          entry.isDirectory() &&
          ['node_modules', 'dist', 'artifacts', '.git'].includes(entry.name)
        ) {
          return []
        }
        return entry.isDirectory() ? walk(target) : target
      }),
    )
  ).flat()
}

function cssBlock(source, prelude) {
  const preludeStart = source.indexOf(prelude)
  assert.notEqual(preludeStart, -1, `missing CSS prelude ${prelude}`)
  const blockStart = source.indexOf('{', preludeStart + prelude.length)
  assert.notEqual(blockStart, -1, `missing CSS block for ${prelude}`)
  let depth = 1
  for (let index = blockStart + 1; index < source.length; index += 1) {
    if (source[index] === '{') depth += 1
    if (source[index] === '}') depth -= 1
    if (depth === 0) return source.slice(blockStart + 1, index)
  }
  assert.fail(`unclosed CSS block for ${prelude}`)
}

test('the workspace separates its public runtime package from its control-plane Domain', async () => {
  const root = JSON.parse(await readFile('package.json', 'utf8'))
  const manifest = JSON.parse(await readFile(`${packageRoot}/package.json`, 'utf8'))
  const workspace = await readFile('pnpm-workspace.yaml', 'utf8')

  assert.equal(root.private, true)
  assert.match(root.scripts.verify, /^pnpm build && /u)
  assert.equal(manifest.name, '@astrale-os/ui')
  assert.equal(manifest.private, undefined)
  assert.equal(manifest.license, 'MIT')
  assert.equal(manifest.publishConfig.registry, 'https://registry.npmjs.org')
  assert.equal(manifest.publishConfig.access, 'public')
  assert.deepEqual(manifest.sideEffects, ['**/*.css'])
  assert.deepEqual(manifest.files, [
    'dist',
    'CHANGELOG.md',
    'README.md',
    'LICENSE',
    'THIRD-PARTY-NOTICES.md',
  ])
  assert.equal(manifest.dependencies?.['@babel/parser'], undefined)
  assert.equal(root.devDependencies?.['@babel/parser'], '8.0.4')
  assert.match(workspace, /^  - 'packages\/\*'$/mu)
  assert.doesNotMatch(workspace, /^  - '(components|constants|preset|styles|ui|utils)'$/mu)

  const manifests = (await walk('.')).filter(
    (file) =>
      file.endsWith('package.json') &&
      !file
        .split(path.sep)
        .some((part) => ['node_modules', 'dist', 'artifacts', '.git'].includes(part)),
  )
  const publishable = []
  for (const file of manifests) {
    const candidate = JSON.parse(await readFile(file, 'utf8'))
    if (candidate.private !== true) publishable.push({ file, name: candidate.name })
  }
  assert.deepEqual(publishable, [{ file: 'packages/ui/package.json', name: '@astrale-os/ui' }])

  assert.deepEqual(Object.keys(manifest.imports).toSorted(), [
    '#astrale-ui/*',
    '#astrale-ui/class-name',
    '#astrale-ui/icon',
  ])

  for (const [subpath, target] of Object.entries(manifest.exports)) {
    if (subpath === './package.json') continue
    const targets = typeof target === 'string' ? [target] : Object.values(target)
    for (const value of targets) {
      assert.match(value, /^\.\/dist\//u, `${subpath} must resolve inside dist`)
      assert.doesNotMatch(value, /\/src\//u)
    }
  }

  const { runtimeComponentNames } = await import('../playground/src/catalog/inventory.ts')
  const publicComponents = Object.entries(manifest.exports)
    .filter(
      ([subpath, target]) =>
        subpath.startsWith('./') &&
        subpath !== './class-name' &&
        !subpath.startsWith('./brand') &&
        target &&
        typeof target === 'object' &&
        typeof target.import === 'string' &&
        target.import.endsWith('/index.js'),
    )
    .map(([subpath]) => subpath.slice(2))
    .toSorted()
  assert.deepEqual([...runtimeComponentNames].toSorted(), publicComponents)
})

test('the inline Geist font face holds the exact latin file the astrale preset loads', async () => {
  const { geistFontFace } = await import('../packages/ui/src/fonts/geist-inline.ts')
  assert.equal(geistFontFace, await renderGeistFontFace(), 'run `pnpm fonts:build`')
  const preset = await readFile(`${packageRoot}/src/theme/presets/astrale.css`, 'utf8')
  assert.match(preset, /url\('\.\.\/fonts\/geist-latin-wght-normal\.woff2'\)/u)
  // The stacks name the face the preset loads; the Shell's own 'Geist Variable' may come first.
  assert.match(preset, /--ui-font-body:[^;]*'Geist'/u)
  assert.match(preset, /--ui-font-heading:[^;]*'Geist'/u)
})

test('the inline Hanken Grotesk font face holds the exact latin file of the Spatial theme', async () => {
  const { hankenGroteskFontFace } =
    await import('../packages/ui/src/fonts/hanken-grotesk-inline.ts')
  assert.equal(hankenGroteskFontFace, await renderHankenGroteskFontFace(), 'run `pnpm fonts:build`')
  const spatial = JSON.parse(await readFile('registry/themes/spatial.astrale-theme.json', 'utf8'))
  assert.match(spatial.typography.body.family, /^'Hanken Grotesk'/u)
})

test('runtime dependencies exclude optional composition and umbrella libraries', async () => {
  const manifest = JSON.parse(await readFile(`${packageRoot}/package.json`, 'utf8'))
  const installed = new Set([
    ...Object.keys(manifest.dependencies ?? {}),
    ...Object.keys(manifest.peerDependencies ?? {}),
  ])
  assert.equal(manifest.dependencies?.['@base-ui/react'], '^1.7.0')
  assert.deepEqual(Object.keys(manifest.dependencies).toSorted(), [
    '@base-ui/react',
    'class-variance-authority',
    'clsx',
    'cmdk',
    'input-otp',
    'lucide-react',
    'react-resizable-panels',
    'tailwind-merge',
  ])
  for (const dependency of forbiddenRuntimeDependencies)
    assert.equal(installed.has(dependency), false)
  assert.equal(
    [...installed].some((name) => name.startsWith('@radix-ui/')),
    false,
  )
  assert.equal(
    [...installed].some((name) => name.startsWith('@astrale-os/sdk')),
    false,
  )
})

test('production source follows semantic owners and contains no hidden application effects', async () => {
  const files = (await walk(`${packageRoot}/src`)).filter((file) => /\.(?:ts|tsx|css)$/u.test(file))
  const source = (await Promise.all(files.map((file) => readFile(file, 'utf8')))).join('\n')

  for (const bucket of ['primitives', 'common', 'shared', 'helpers', 'utils']) {
    assert.equal(
      files.some((file) => file.split(path.sep).includes(bucket)),
      false,
    )
  }
  assert.doesNotMatch(source, /@astrale-os\/(?:ui-components|ui-utils|ui-styles)/u)
  assert.doesNotMatch(source, /(?:from|import\()\s*['"]#ui\//u)
  assert.doesNotMatch(
    source,
    /(?:localStorage|sessionStorage|document\.cookie|\bfetch\(|XMLHttpRequest|EventSource|WebSocket)/u,
  )
})

test('the exact shadcn support layer maps orientation shorthand to Base UI state', async () => {
  const support = await readFile(`${packageRoot}/src/theme/shadcn-tailwind.css`, 'utf8')
  assert.match(
    support,
    /@custom-variant data-horizontal\s*\{\s*&:where\(\[data-orientation="horizontal"\]\)/u,
  )
  assert.match(
    support,
    /@custom-variant data-vertical\s*\{\s*&:where\(\[data-orientation="vertical"\]\)/u,
  )
  const owners = [
    'action/button-group',
    'action/toggle-group',
    'content/separator',
    'input/field',
    'input/slider',
    'layout/scroll-area',
    'navigation/tabs',
  ]
  for (const owner of owners) {
    const source = await readFile(`${packageRoot}/src/${owner}/index.tsx`, 'utf8')
    assert.match(source, /(?:group-)?data-(?:horizontal|vertical)(?:[/:]|\b)/u, owner)
  }
})

test('theme has an opt-in reset and all public presets own the same character vocabulary', async () => {
  const theme = await readFile(`${packageRoot}/src/theme/theme.css`, 'utf8')
  const tokens = await readFile(`${packageRoot}/src/theme/tokens.css`, 'utf8')
  const source = await readFile(`${packageRoot}/src/theme/source.css`, 'utf8')
  const reset = await readFile(`${packageRoot}/src/theme/reset.css`, 'utf8')
  const tailwind = await readFile(`${packageRoot}/src/theme/tailwind.css`, 'utf8')
  // Component rules compile below consumer utilities; the Tailwind contract ships uncompiled.
  assert.match(theme, /@import 'tailwindcss\/utilities\.css' layer\(components\) source\(none\);/u)
  assert.match(theme, /@import '\.\/tailwind\.css';/u)
  assert.match(theme, /@import '\.\/tokens\.css';/u)
  assert.doesNotMatch(theme, /@theme inline/u)
  // Tokens and component-owned rules are plain CSS, shared by both entries.
  assert.match(tokens, /^@layer theme, base, components, utilities;$/mu)
  assert.match(cssBlock(tokens, '@layer components'), /:where\(\[data-slot\]\)/u)
  assert.doesNotMatch(tokens, /@import|@source|@theme|@utility|@custom-variant/u)
  // The source entry hands the consumer's Tailwind the package's vocabulary and sources, and never
  // brings compiled utilities or a second `utilities` import of its own.
  for (const line of [
    "@import 'tw-animate-css';",
    "@import './shadcn-tailwind.css';",
    "@import './tailwind.css';",
    "@import './tokens.css';",
    "@source '../**/*.{ts,tsx}';",
  ]) {
    assert.ok(source.includes(line), `source.css must declare ${line}`)
  }
  assert.doesNotMatch(source, /^@import 'tailwindcss/mu)
  assert.doesNotMatch(source, /^@import '\.\/theme\.css'/mu)
  assert.match(tailwind, /@custom-variant dark \(&:where\(\.dark, \.dark \*\)\);/u)
  const contract = cssBlock(tailwind, '@theme inline')
  for (const mapping of [
    '--color-background: var(--ui-background)',
    '--color-border: var(--ui-border)',
    '--radius-lg: var(--ui-radius)',
    '--font-serif: var(--ui-font-heading)',
    '--font-heading: var(--ui-font-heading)',
  ]) {
    assert.ok(contract.includes(mapping), `tailwind.css contract must map ${mapping}`)
  }
  assert.match(theme, /@source '\.\.\/\*\*\/\*\.\{ts,tsx\}';/u)
  assert.doesNotMatch(theme, /tailwindcss\/preflight/u)
  assert.doesNotMatch(theme, /@import\s+["']\.\/reset/u)
  const bodyTypography = cssBlock(tokens, ':where([data-slot])')
  assert.match(bodyTypography, /font-weight:\s*var\(--ui-weight-body\)/u)
  assert.doesNotMatch(bodyTypography, /!important/u)
  // The reset is opt-in and layered under `base`, below component defaults and utilities.
  assert.match(reset, /^@layer theme, base, components, utilities;$/mu)
  assert.match(reset, /^@import '\.\/preflight\.css' layer\(base\);$/mu)
  const resetBase = cssBlock(reset, '@layer base')
  const resetSupportStart = resetBase.indexOf('\n  * {\n')
  assert.notEqual(resetSupportStart, -1, 'missing universal reset support selector')
  const resetSupport = cssBlock(resetBase.slice(resetSupportStart + 1), '*')
    .replace(/\/\*[\s\S]*?\*\//gu, '')
    .split(';')
    .map((declaration) => declaration.trim())
    .filter(Boolean)
  assert.deepEqual(resetSupport, [
    'border-color: var(--ui-border)',
    'outline-color: color-mix(in oklab, var(--ui-ring) 50%, transparent)',
  ])
  const reducedMotion = cssBlock(tokens, '@media (prefers-reduced-motion: reduce)')
  const slotMotion = cssBlock(reducedMotion, ":where([data-slot]:not([data-slot='spinner']))")
  assert.deepEqual(
    [...slotMotion.matchAll(/(?:animation|transition)-duration:\s*[^;]+/gu)].map(
      (match) => match[0],
    ),
    ['animation-duration: 1ms !important', 'transition-duration: 1ms !important'],
  )
  const accordionMotion = cssBlock(reducedMotion, ":where([data-slot='accordion-content'])")
  assert.deepEqual(
    [...accordionMotion.matchAll(/(?:animation|transition)-duration:\s*[^;]+/gu)].map(
      (match) => match[0],
    ),
    ['animation-duration: 0s !important', 'transition-duration: 0s !important'],
  )

  const presets = await Promise.all(
    ['astrale', 'compact', 'expressive'].map((name) =>
      readFile(`${packageRoot}/src/theme/presets/${name}.css`, 'utf8'),
    ),
  )
  for (const preset of presets) {
    for (const token of [
      '--ui-primary',
      '--ui-radius',
      '--ui-control-height',
      '--ui-font-body',
      '--ui-shadow-panel',
      '--ui-motion-fast',
    ]) {
      assert.match(preset, new RegExp(token))
    }
    assert.match(preset, /\.dark/u)
  }
  assert.equal(new Set(presets).size, presets.length)
})
