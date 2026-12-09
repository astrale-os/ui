import { act, renderHook } from '@testing-library/react'
import { createHash } from 'node:crypto'
import { describe, expect, test } from 'vitest'

import observatorySource from '../../../registry/themes/observatory.astrale-theme.json'
import {
  parseThemeDocument,
  renderThemeCss,
  serializeThemeDocument,
  ThemeDocumentError,
  type ThemeDocument,
} from '../../../tooling/theme-document/index.js'
import {
  cssColorOver,
  cssContrastRatio,
  formatOklch,
  gamutMap,
  inSrgbGamut,
  parseCssColor,
  parseCssOklch,
  perceptualDistance,
  perceptualLightness,
  solveForeground,
  solveOnColorForeground,
} from '../../../tooling/theme-generator/color.js'
import {
  admitGeneratedTheme,
  generateTheme,
  generateThemeWithAdmission,
  replayPristineTheme,
  sampleThemeDNA,
  themeLegibilityReasons,
} from '../../../tooling/theme-generator/index.js'
import { defaultTheme, useThemeWorkspace } from './workspace.js'

const observatory = parseThemeDocument(observatorySource)
const seed = '0123456789abcdef0123456789abcdef'

function generatedTheme() {
  const result = generateTheme({ kind: 'new-direction', theme: observatory, seed, locks: [] })
  if (result.kind === 'failure') throw new Error(result.message)
  return result.theme
}

describe('theme generator', () => {
  test('matches independent WCAG and color-space reference vectors', () => {
    expect(cssContrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 8)
    expect(cssContrastRatio('#777777', '#ffffff')).toBeCloseTo(4.478_089, 5)
    expect(parseCssColor('rgb(0 0 0 / 0.25)')?.alpha).toBe(0.25)
    expect(parseCssColor('#ffffff80')?.alpha).toBeCloseTo(128 / 255, 8)
    expect(perceptualDistance('#336699', '#336699')).toBe(0)
    expect(parseCssOklch('oklch(0.6 0.1 100grad)')?.h).toBeCloseTo(90, 8)
    expect(parseCssOklch(`oklch(0.6 0.1 ${Math.PI / 2}rad)`)?.h).toBeCloseTo(90, 8)
    expect(parseCssOklch('oklch(0.6 0.1 0.25turn)')?.h).toBeCloseTo(90, 8)
    expect(parseCssColor('hsl(100grad 100% 50%)')).toEqual(parseCssColor('hsl(90deg 100% 50%)'))
    const mapped = gamutMap({ l: 0.62, c: 0.5, h: 24 })
    expect(mapped.l).toBe(0.62)
    expect(mapped.h).toBe(24)
    expect(mapped.c).toBeLessThan(0.5)
    expect(inSrgbGamut(mapped)).toBe(true)
    expect(Object.values(parseCssColor(formatOklch(mapped)) ?? {}).slice(0, 3)).toEqual(
      expect.arrayContaining([expect.any(Number)]),
    )
  })

  test('judges a translucent token by the color it renders over its surface', () => {
    expect(cssColorOver('#336699', '#ffffff')).toBe('#336699')
    expect(cssColorOver('rgb(0 0 0 / 0.5)', '#ffffff')).toBe('rgb(127.5 127.5 127.5)')
    const light = { ...observatory.appearance.light, accent: 'rgb(0 0 0 / 0.05)' }
    const washed = { ...observatory, appearance: { ...observatory.appearance, light } }
    // Bare channels would put the dark accent far from the card; rendered, it is a faint wash.
    expect(
      themeLegibilityReasons({
        ...washed,
        appearance: { ...washed.appearance, light: { ...light, accent: 'rgb(0 0 0 / 0.005)' } },
      }),
    ).toContain('light.accent must stand apart from card by 0.03 in OKLab.')
    expect(
      themeLegibilityReasons({
        ...washed,
        appearance: {
          ...washed.appearance,
          light: { ...light, accentForeground: 'rgb(0 0 0 / 0.2)' },
        },
      }),
    ).toContain('light.accentForeground must contrast with accent by 4.5:1.')
  })

  test('samples the same DNA and complete admitted document for the same seed', () => {
    expect(sampleThemeDNA(seed)).toEqual(sampleThemeDNA(seed))
    const first = generatedTheme()
    const second = generatedTheme()
    expect(serializeThemeDocument(first)).toBe(serializeThemeDocument(second))
    expect(admitGeneratedTheme(first)).toEqual({ ok: true, reasons: [] })
    expect(
      replayPristineTheme(
        first as typeof first & { generation: NonNullable<typeof first.generation> },
      ),
    ).toEqual(first)
  })

  test('locks engine V5 to a canonical serialized output digest', () => {
    const digest = createHash('sha256')
      .update(serializeThemeDocument(generatedTheme()))
      .digest('hex')
    expect(digest).toBe('5f22f3342d79a9096d39b71f514b4c7050e89fbaf3d1b11f74515ed5f5ca46d5')
  })

  test('uses high-contrast white or black text for semantic fills', () => {
    const cases = [
      { background: { l: 0.34, c: 0.16, h: 250 }, expected: 'light' },
      { background: { l: 0.82, c: 0.12, h: 80 }, expected: 'dark' },
      { background: { l: 0.57, c: 0.18, h: 145 }, expected: 'dark' },
    ] as const
    for (const { background, expected } of cases) {
      const foreground = solveOnColorForeground(background)
      expect(foreground.l).toBe(expected === 'light' ? 1 : 0)
      expect(
        cssContrastRatio(formatOklch(gamutMap(background)), formatOklch(foreground)),
      ).toBeGreaterThanOrEqual(4.5)
    }
  })

  test('preserves contrast after token serialization across the polarity crossover', () => {
    for (const hue of [0, 60, 120, 180, 240, 300]) {
      for (const chroma of [0, 0.08, 0.2]) {
        for (let step = 50; step <= 950; step += 1) {
          const background = { l: step / 1000, c: chroma, h: hue }
          const foreground = solveOnColorForeground(background)
          expect(
            cssContrastRatio(formatOklch(gamutMap(background)), formatOklch(gamutMap(foreground))),
          ).toBeGreaterThanOrEqual(4.5)
        }
      }
    }
    expect(solveOnColorForeground({ l: 0.56, c: 0, h: 0 })).toEqual({ l: 1, c: 0, h: 0 })
    expect(solveOnColorForeground({ l: 0.57, c: 0, h: 0 })).toEqual({ l: 0, c: 0, h: 0 })
  })

  test('keeps every generated semantic foreground white or black and exercises both polarities', () => {
    const pairs = [
      ['primary', 'primaryForeground'],
      ['secondary', 'secondaryForeground'],
      ['accent', 'accentForeground'],
      ['destructive', 'destructiveForeground'],
      ['success', 'successForeground'],
      ['info', 'infoForeground'],
      ['warning', 'warningForeground'],
      ['sidebarPrimary', 'sidebarPrimaryForeground'],
      ['sidebarAccent', 'sidebarAccentForeground'],
    ] as const
    const polarities = new Set<string>()
    const darkPrimaryPolarities = new Set<string>()
    for (let index = 0; index < 256; index += 1) {
      const result = generateTheme({
        kind: 'new-direction',
        theme: observatory,
        seed: index.toString(16).padStart(32, '0'),
        locks: [],
      })
      if (result.kind === 'failure') throw new Error(result.message)
      for (const mode of ['light', 'dark'] as const) {
        for (const [surface, foreground] of pairs) {
          const foregroundColor = parseCssOklch(result.theme.appearance[mode][foreground])
          expect(foregroundColor).toBeDefined()
          expect(foregroundColor?.l === 0 || foregroundColor?.l === 1).toBe(true)
          expect(
            cssContrastRatio(
              result.theme.appearance[mode][surface],
              result.theme.appearance[mode][foreground],
            ),
          ).toBeGreaterThanOrEqual(4.5)
          polarities.add((foregroundColor?.l ?? 0) >= 0.94 ? 'light' : 'dark')
          if (mode === 'dark' && foreground === 'primaryForeground') {
            darkPrimaryPolarities.add(foregroundColor?.l === 1 ? 'light' : 'dark')
          }
        }
        expect(result.theme.appearance[mode].sidebarPrimaryForeground).toBe(
          result.theme.appearance[mode].primaryForeground,
        )
        expect(result.theme.appearance[mode].sidebarAccentForeground).toBe(
          result.theme.appearance[mode].accentForeground,
        )
      }
    }
    expect(polarities).toEqual(new Set(['light', 'dark']))
    expect(darkPrimaryPolarities).toEqual(new Set(['light', 'dark']))
  })

  test('does not leak prior theme tokens into any unlocked branch', () => {
    const parent = generatedTheme()
    const altered = parseThemeDocument({
      ...observatory,
      name: 'alternate-source',
      label: 'Alternate source',
      appearance: parent.appearance,
      typography: parent.typography,
      geometry: parent.geometry,
      density: parent.density,
      effects: parent.effects,
      motion: parent.motion,
    })
    const requestSeed = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
    const first = generateTheme({
      kind: 'new-direction',
      theme: observatory,
      seed: requestSeed,
      locks: [],
    })
    const second = generateTheme({
      kind: 'new-direction',
      theme: altered,
      seed: requestSeed,
      locks: [],
    })
    if (first.kind === 'failure' || second.kind === 'failure') throw new Error('Generation failed.')
    expect(first.theme.appearance).toEqual(second.theme.appearance)
    expect(first.theme.typography).toEqual(second.theme.typography)
    expect(first.theme.geometry).toEqual(second.theme.geometry)
    expect(first.theme.density).toEqual(second.theme.density)
    expect(first.theme.name).toBe('observatory')
    expect(second.theme.name).toBe('alternate-source')
  })

  test('preserves locked branches byte-for-byte', () => {
    const first = generatedTheme()
    if (!first.generation) throw new Error('Expected generator provenance.')
    const result = generateTheme({
      kind: 'variation',
      theme: first as typeof first & { generation: typeof first.generation },
      seed: 'fedcba9876543210fedcba9876543210',
      locks: ['typography', 'geometry'],
    })
    expect(result.kind).toBe('generated')
    if (result.kind === 'failure') throw new Error(result.message)
    expect(result.theme.typography).toEqual(first.typography)
    expect(result.theme.geometry).toEqual(first.geometry)
    expect(result.theme.density).toEqual(first.density)
    expect(result.theme.effects).toEqual(first.effects)
    expect(result.theme.motion).toEqual(first.motion)
    expect(result.theme.appearance).not.toEqual(first.appearance)
  })

  test('rejects an action when every branch is locked', () => {
    expect(
      generateTheme({
        kind: 'new-direction',
        theme: observatory,
        seed,
        locks: ['palette', 'typography', 'geometry'],
      }),
    ).toMatchObject({ kind: 'failure', code: 'all-branches-locked' })
  })

  test('retries only the rejected subsystem and bounds fallback behavior to twelve attempts', () => {
    const request = {
      kind: 'new-direction' as const,
      theme: observatory,
      seed: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
      locks: [] as const,
    }
    const baseline = generateTheme(request)
    if (baseline.kind === 'failure' || !baseline.theme.generation)
      throw new Error('Baseline failed.')
    let retryCalls = 0
    const retried = generateThemeWithAdmission(request, (theme) => {
      retryCalls += 1
      return retryCalls === 1
        ? { ok: false, reasons: ['Typography family was rejected for qualification.'] }
        : admitGeneratedTheme(theme)
    })
    if (retried.kind === 'failure' || !retried.theme.generation) throw new Error('Retry failed.')
    expect(retried.attempts).toBe(2)
    expect(retried.theme.generation.derivationSeeds.palette).toBe(
      baseline.theme.generation.derivationSeeds.palette,
    )
    expect(retried.theme.generation.derivationSeeds.geometry).toBe(
      baseline.theme.generation.derivationSeeds.geometry,
    )
    expect(retried.theme.generation.derivationSeeds.typography).not.toBe(
      baseline.theme.generation.derivationSeeds.typography,
    )
    expect(retried.theme.appearance).toEqual(baseline.theme.appearance)
    expect(retried.theme.geometry).toEqual(baseline.theme.geometry)
    expect(retried.theme.density).toEqual(baseline.theme.density)
    expect(retried.theme.effects).toEqual(baseline.theme.effects)
    expect(retried.theme.motion).toEqual(baseline.theme.motion)

    let fallbackCalls = 0
    const fallback = generateThemeWithAdmission(request, (theme) => {
      fallbackCalls += 1
      return fallbackCalls <= 12
        ? { ok: false, reasons: ['light.chart1 was rejected for qualification.'] }
        : admitGeneratedTheme(theme)
    })
    expect(fallbackCalls).toBe(13)
    expect(fallback.kind).toBe('fallback')
    if (fallback.kind !== 'fallback' || !fallback.theme.generation) throw new Error('No fallback.')
    expect(fallback.theme.generation.lineage).toEqual({ kind: 'fallback', failedAttempts: 12 })
    expect(admitGeneratedTheme(fallback.theme).ok).toBe(true)
    expect(
      generateTheme({
        kind: 'variation',
        theme: fallback.theme as typeof fallback.theme & {
          generation: typeof fallback.theme.generation
        },
        seed: 'cccccccccccccccccccccccccccccccc',
        locks: [],
      }),
    ).toMatchObject({ kind: 'failure', code: 'variation-unavailable' })

    const terminal = generateThemeWithAdmission(request, () => ({
      ok: false,
      reasons: ['light.chart1 was rejected for qualification.'],
    }))
    expect(terminal).toMatchObject({ kind: 'failure', code: 'generation-failed' })
  })

  test('preserves tokens, DNA, and branch seeds across every lock combination and action', () => {
    const parent = generatedTheme()
    if (!parent.generation) throw new Error('Expected generator provenance.')
    const combinations = [
      ['palette'],
      ['typography'],
      ['geometry'],
      ['palette', 'typography'],
      ['palette', 'geometry'],
      ['typography', 'geometry'],
    ] as const
    const output = (theme: ThemeDocument, branch: 'palette' | 'typography' | 'geometry') =>
      branch === 'palette'
        ? theme.appearance
        : branch === 'typography'
          ? theme.typography
          : {
              geometry: theme.geometry,
              density: theme.density,
              effects: theme.effects,
              motion: theme.motion,
            }
    for (const kind of ['new-direction', 'variation'] as const) {
      for (const [index, locks] of combinations.entries()) {
        const result = generateTheme({
          kind,
          theme: parent as typeof parent & { generation: typeof parent.generation },
          seed: (index + (kind === 'variation' ? 200 : 100)).toString(16).padStart(32, '0'),
          locks,
        })
        if (result.kind === 'failure' || !result.theme.generation) {
          throw new Error(result.kind === 'failure' ? result.message : 'Missing provenance.')
        }
        const locked = new Set<string>(locks)
        for (const branch of ['palette', 'typography', 'geometry'] as const) {
          if (locked.has(branch)) {
            expect(output(result.theme, branch)).toEqual(output(parent, branch))
            expect(result.theme.generation.dna[branch]).toEqual(parent.generation.dna[branch])
            expect(result.theme.generation.derivationSeeds[branch]).toBe(
              parent.generation.derivationSeeds[branch],
            )
          } else {
            expect(output(result.theme, branch)).not.toEqual(output(parent, branch))
            expect(result.theme.generation.derivationSeeds[branch]).not.toBe(
              parent.generation.derivationSeeds[branch],
            )
          }
        }
        expect(
          replayPristineTheme(
            result.theme as typeof result.theme & { generation: typeof result.theme.generation },
          ),
        ).toEqual(result.theme)
      }
    }
  })

  test('rejects invalid locked output without mutating the source', () => {
    const parent = generatedTheme()
    if (!parent.generation) throw new Error('Expected generator provenance.')
    const invalid = parseThemeDocument({
      ...parent,
      generation: { ...parent.generation, editedBranches: ['palette'] },
      appearance: {
        ...parent.appearance,
        light: {
          ...parent.appearance.light,
          primaryForeground: parent.appearance.light.primary,
        },
      },
    }) as typeof parent & { generation: typeof parent.generation }
    const before = serializeThemeDocument(invalid)
    expect(
      generateTheme({
        kind: 'variation',
        theme: invalid,
        seed: '11111111111111111111111111111111',
        locks: ['palette'],
      }),
    ).toMatchObject({ kind: 'failure', code: 'locked-branch-invalid' })
    expect(serializeThemeDocument(invalid)).toBe(before)
  })

  test('keeps author typography in a locked typography branch and catalog typography elsewhere', () => {
    const parent = generatedTheme()
    if (!parent.generation) throw new Error('Expected generator provenance.')
    const authored = parseThemeDocument({
      ...parent,
      generation: { ...parent.generation, editedBranches: ['typography'] },
      typography: {
        ...parent.typography,
        body: { ...parent.typography.body, weight: 450 },
        heading: {
          ...parent.typography.heading,
          family: "'Hanken Grotesk', ui-sans-serif, sans-serif",
        },
        label: { weight: 550 },
      },
    }) as typeof parent & { generation: typeof parent.generation }
    expect(admitGeneratedTheme(authored, { locks: [] }).reasons).toEqual(
      expect.arrayContaining([
        expect.stringContaining('does not provide weight 450'),
        expect.stringContaining('does not provide label weight 550'),
        expect.stringContaining(
          "'Hanken Grotesk', ui-sans-serif, sans-serif is not in font catalog",
        ),
      ]),
    )
    const result = generateTheme({
      kind: 'variation',
      theme: authored,
      seed: '22222222222222222222222222222222',
      locks: ['typography'],
    })
    if (result.kind !== 'generated') throw new Error(`Expected a generated theme: ${result.kind}`)
    expect(result.theme.typography).toEqual(authored.typography)
  })

  test('keeps provenance out of CSS and rejects malformed or unsupported metadata atomically', () => {
    const generated = generatedTheme()
    const { generation: _generation, ...plain } = generated
    expect(renderThemeCss(generated)).toBe(renderThemeCss(parseThemeDocument(plain)))
    for (const generation of [
      { ...generated.generation, engineVersion: 1 },
      { ...generated.generation, seed: 'ABCDEF0123456789ABCDEF0123456789' },
      { ...generated.generation, locks: ['palette', 'palette'] },
      {
        ...generated.generation,
        derivationSeeds: { ...generated.generation?.derivationSeeds, extra: seed },
      },
      {
        ...generated.generation,
        dna: {
          ...generated.generation?.dna,
          palette: { ...generated.generation?.dna.palette, colorfulness: 1.1 },
        },
      },
    ]) {
      expect(() => parseThemeDocument({ ...generated, generation })).toThrow(ThemeDocumentError)
    }
  })

  test('rejects transparent colors, wrong font roles, broken surfaces, and invalid geometry', () => {
    const generated = generatedTheme()
    const { generation: _generation, ...plain } = generated
    const primary = parseCssOklch(plain.appearance.light.primary)
    if (!primary) throw new Error('Generated primary must be OKLCH.')
    const thresholdGray = formatOklch(solveForeground(primary, 4.5))
    expect(cssContrastRatio(plain.appearance.light.primary, thresholdGray)).toBeGreaterThanOrEqual(
      4.5,
    )
    const thresholdLightness = perceptualLightness(thresholdGray)
    expect(
      thresholdLightness !== undefined && thresholdLightness > 0.22 && thresholdLightness < 0.94,
    ).toBe(true)
    const candidates = [
      {
        reason: 'light.primaryForeground must be white or black on-color text',
        theme: {
          ...plain,
          appearance: {
            ...plain.appearance,
            light: { ...plain.appearance.light, primaryForeground: thresholdGray },
          },
        },
      },
      {
        reason: 'must be opaque',
        theme: {
          ...plain,
          appearance: {
            ...plain.appearance,
            light: { ...plain.appearance.light, foreground: 'rgb(0 0 0 / 0)' },
          },
        },
      },
      {
        reason: 'not eligible for the body role',
        theme: {
          ...plain,
          typography: {
            ...plain.typography,
            body: { ...plain.typography.body, family: plain.typography.mono },
          },
        },
      },
      {
        reason: 'not eligible for the terminal role',
        theme: {
          ...plain,
          typography: { ...plain.typography, mono: plain.typography.body.family },
        },
      },
      {
        reason: 'surface ordering is invalid',
        theme: {
          ...plain,
          appearance: {
            ...plain.appearance,
            light: {
              ...plain.appearance.light,
              card: plain.appearance.light.secondary,
            },
          },
        },
      },
      {
        reason: 'geometry is outside its admitted range',
        theme: {
          ...plain,
          density: { ...plain.density, controlSmall: '3.25rem' },
        },
      },
      {
        reason: 'geometry is outside its admitted range',
        theme: {
          ...plain,
          motion: { fast: '280ms', standard: '120ms' },
        },
      },
    ]
    for (const { theme, reason } of candidates) {
      expect(admitGeneratedTheme(parseThemeDocument(theme)).reasons).toEqual(
        expect.arrayContaining([expect.stringContaining(reason)]),
      )
    }
  })

  test('enforces on-color admission independently for every semantic pair and mode', () => {
    const generated = generatedTheme()
    const { generation: _generation, ...plain } = generated
    const pairs = [
      ['primary', 'primaryForeground'],
      ['secondary', 'secondaryForeground'],
      ['accent', 'accentForeground'],
      ['destructive', 'destructiveForeground'],
      ['success', 'successForeground'],
      ['info', 'infoForeground'],
      ['warning', 'warningForeground'],
      ['sidebarPrimary', 'sidebarPrimaryForeground'],
      ['sidebarAccent', 'sidebarAccentForeground'],
    ] as const
    const middle = 'oklch(0.55 0 0)'
    expect(cssContrastRatio('oklch(1 0 0)', middle)).toBeGreaterThanOrEqual(4.5)
    for (const mode of ['light', 'dark'] as const) {
      for (const [surface, foreground] of pairs) {
        const candidate = parseThemeDocument({
          ...plain,
          appearance: {
            ...plain.appearance,
            [mode]: {
              ...plain.appearance[mode],
              [surface]: 'oklch(1 0 0)',
              [foreground]: middle,
            },
          },
        })
        expect(admitGeneratedTheme(candidate).reasons).toContain(
          `${mode}.${foreground} must be white or black on-color text.`,
        )
      }
    }
    for (const foreground of ['oklch(0.16 0 0)', 'oklch(0.985 0 0)']) {
      const candidate = parseThemeDocument({
        ...plain,
        appearance: {
          ...plain.appearance,
          light: { ...plain.appearance.light, primaryForeground: foreground },
        },
      })
      expect(admitGeneratedTheme(candidate).reasons).toContain(
        'light.primaryForeground must be white or black on-color text.',
      )
    }
  })

  test('rejects pristine metadata that does not replay to the document tokens', () => {
    const generated = generatedTheme()
    const forged = parseThemeDocument({
      ...generated,
      appearance: {
        ...generated.appearance,
        light: { ...generated.appearance.light, border: generated.appearance.light.ring },
      },
    })
    expect(admitGeneratedTheme(forged)).toMatchObject({
      ok: false,
      reasons: expect.arrayContaining([
        expect.stringContaining('palette tokens do not match their pristine generator provenance'),
      ]),
    })

    expect(admitGeneratedTheme(generated)).toEqual({ ok: true, reasons: [] })
    expect(
      generateTheme({
        kind: 'variation',
        theme: generated as typeof generated & {
          generation: NonNullable<typeof generated.generation>
        },
        seed: '0023456789abcdef0123456789abcdef',
        locks: [],
      }).kind,
    ).toBe('generated')
    generated.appearance.light.border = generated.appearance.light.ring
    expect(admitGeneratedTheme(generated)).toMatchObject({
      ok: false,
      reasons: expect.arrayContaining([
        expect.stringContaining('palette tokens do not match their pristine generator provenance'),
      ]),
    })

    expect(
      generateTheme({
        kind: 'variation',
        theme: generated as typeof generated & {
          generation: NonNullable<typeof generated.generation>
        },
        seed: '1123456789abcdef0123456789abcdef',
        locks: [],
      }),
    ).toMatchObject({
      kind: 'failure',
      code: 'generation-failed',
      message: expect.stringContaining(
        'palette tokens do not match their pristine generator provenance',
      ),
    })

    const metadataMutation = generatedTheme()
    if (!metadataMutation.generation) throw new Error('Expected generator provenance.')
    expect(
      generateTheme({
        kind: 'variation',
        theme: metadataMutation as typeof metadataMutation & {
          generation: NonNullable<typeof metadataMutation.generation>
        },
        seed: '1023456789abcdef0123456789abcdef',
        locks: [],
      }).kind,
    ).toBe('generated')
    Object.assign(metadataMutation.generation.dna.palette, {
      hue: (metadataMutation.generation.dna.palette.hue + 90) % 360,
    })
    expect(
      generateTheme({
        kind: 'variation',
        theme: metadataMutation as typeof metadataMutation & {
          generation: NonNullable<typeof metadataMutation.generation>
        },
        seed: '2123456789abcdef0123456789abcdef',
        locks: [],
      }),
    ).toMatchObject({
      kind: 'failure',
      code: 'generation-failed',
      message: expect.stringContaining(
        'palette tokens do not match their pristine generator provenance',
      ),
    })
  })

  test('commits generation once and restores bootstrap locks on Undo', async () => {
    const workspace = renderHook(() => useThemeWorkspace())
    act(() => workspace.result.current.toggleLock('typography'))
    expect(workspace.result.current.locks).toEqual(['typography'])
    expect(workspace.result.current.canUndo).toBe(false)

    let generated: Awaited<ReturnType<typeof workspace.result.current.newDirection>> | undefined
    await act(async () => {
      generated = await workspace.result.current.newDirection()
      expect(generated.kind).toBe('generated')
    })
    if (!generated || generated.kind === 'failure') throw new Error('Expected generated theme.')
    expect(workspace.result.current.theme).toBe(generated.theme)
    expect(workspace.result.current.theme.generation?.locks).toEqual(['typography'])
    expect(workspace.result.current.theme.typography).toEqual(defaultTheme.typography)
    expect(workspace.result.current.canUndo).toBe(true)

    act(() => workspace.result.current.undo())
    expect(workspace.result.current.theme).toEqual(defaultTheme)
    expect(workspace.result.current.locks).toEqual(['typography'])
    expect(workspace.result.current.canUndo).toBe(false)
  })

  test('does not turn an unavailable Variation call into a new direction', async () => {
    const workspace = renderHook(() => useThemeWorkspace())
    const before = workspace.result.current.theme
    await act(async () => {
      expect(await workspace.result.current.variation()).toMatchObject({
        kind: 'failure',
        code: 'variation-unavailable',
      })
    })
    expect(workspace.result.current.theme).toBe(before)
    expect(workspace.result.current.canUndo).toBe(false)
  })

  test('reports the explicit no-op state when every workspace branch is locked', async () => {
    const workspace = renderHook(() => useThemeWorkspace())
    act(() => workspace.result.current.toggleLock('palette'))
    act(() => workspace.result.current.toggleLock('typography'))
    act(() => workspace.result.current.toggleLock('geometry'))
    expect(workspace.result.current.generationDisabled).toBe(true)
    await act(async () => {
      expect(await workspace.result.current.newDirection()).toMatchObject({
        kind: 'failure',
        code: 'all-branches-locked',
      })
    })
    expect(workspace.result.current.canUndo).toBe(false)
  })

  test('marks only manually edited generator branches and makes lock toggles undoable', async () => {
    const workspace = renderHook(() => useThemeWorkspace())
    await act(async () => {
      const result = await workspace.result.current.newDirection()
      expect(result.kind).toBe('generated')
    })
    act(() => workspace.result.current.setIdentity('label', 'Local direction'))
    expect(workspace.result.current.theme.generation?.editedBranches).toEqual([])
    act(() => workspace.result.current.setColor('light', 'primary', 'oklch(0.5 0.1 120)'))
    expect(workspace.result.current.theme.generation?.editedBranches).toEqual(['palette'])
    act(() =>
      workspace.result.current.setValue('typography', 'body', {
        ...workspace.result.current.theme.typography.body,
        weight: 500,
      }),
    )
    expect(workspace.result.current.theme.generation?.editedBranches).toEqual([
      'palette',
      'typography',
    ])
    act(() => workspace.result.current.toggleLock('palette'))
    expect(workspace.result.current.locks).toEqual(['palette'])
    act(() => workspace.result.current.undo())
    expect(workspace.result.current.locks).toEqual([])
  })

  test('maps every manual editor surface to its exact provenance branch', () => {
    const workspace = renderHook(() => useThemeWorkspace())
    const base = generatedTheme()
    const edits: Array<{
      expected: readonly string[]
      apply(): void
    }> = [
      {
        expected: ['palette'],
        apply: () => workspace.result.current.setColor('light', 'border', '#123456'),
      },
      {
        expected: ['typography'],
        apply: () =>
          workspace.result.current.setValue('typography', 'body', {
            ...workspace.result.current.theme.typography.body,
            leading: '1.6',
          }),
      },
      {
        expected: ['typography'],
        apply: () =>
          workspace.result.current.setValue('typography', 'heading', {
            ...workspace.result.current.theme.typography.heading,
            tracking: '-0.02em',
          }),
      },
      {
        expected: ['typography'],
        apply: () =>
          workspace.result.current.setValue(
            'typography',
            'mono',
            workspace.result.current.theme.typography.mono,
          ),
      },
      {
        expected: ['geometry'],
        apply: () => workspace.result.current.setValue('geometry', 'radius', '0.5rem'),
      },
      {
        expected: ['geometry'],
        apply: () => workspace.result.current.setValue('geometry', 'panelRadius', '0.8rem'),
      },
      {
        expected: ['geometry'],
        apply: () => workspace.result.current.setValue('density', 'control', '2.4rem'),
      },
      {
        expected: ['geometry'],
        apply: () => workspace.result.current.setValue('density', 'controlSmall', '2rem'),
      },
      {
        expected: ['geometry'],
        apply: () => workspace.result.current.setValue('density', 'controlLarge', '2.8rem'),
      },
      {
        expected: ['geometry'],
        apply: () => workspace.result.current.setValue('geometry', 'actionRadius', '9999px'),
      },
      {
        expected: ['geometry'],
        apply: () => workspace.result.current.setEffect('light', 'controlShadow', 'none'),
      },
      {
        expected: ['geometry'],
        apply: () => workspace.result.current.setEffect('dark', 'panelShadow', 'none'),
      },
      {
        expected: ['geometry'],
        apply: () => workspace.result.current.setEffect('light', 'overlayShadow', 'none'),
      },
      {
        expected: ['geometry'],
        apply: () => workspace.result.current.setEffect('dark', 'backdrop', 'oklch(0 0 0 / 0.4)'),
      },
      {
        expected: ['geometry'],
        apply: () => workspace.result.current.setValue('motion', 'fast', '100ms'),
      },
      {
        expected: ['geometry'],
        apply: () => workspace.result.current.setValue('motion', 'standard', '200ms'),
      },
      { expected: [], apply: () => workspace.result.current.setIdentity('name', 'local-theme') },
      { expected: [], apply: () => workspace.result.current.setIdentity('label', 'Local theme') },
      { expected: [], apply: () => workspace.result.current.setIdentity('description', '') },
    ]
    for (const edit of edits) {
      act(() => workspace.result.current.load(base))
      act(edit.apply)
      expect(workspace.result.current.theme.generation?.editedBranches).toEqual(edit.expected)
    }
  })

  test('undoes a generation before undoing the preceding persisted lock toggle', async () => {
    const workspace = renderHook(() => useThemeWorkspace())
    await act(async () => {
      await workspace.result.current.newDirection()
    })
    act(() => workspace.result.current.toggleLock('palette'))
    const beforeGeneration = workspace.result.current.theme
    await act(async () => {
      await workspace.result.current.newDirection()
    })
    act(() => workspace.result.current.undo())
    expect(workspace.result.current.theme).toEqual(beforeGeneration)
    expect(workspace.result.current.locks).toEqual(['palette'])
    act(() => workspace.result.current.undo())
    expect(workspace.result.current.locks).toEqual([])
  })
})
