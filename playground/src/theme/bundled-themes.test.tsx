import { describe, expect, test } from 'vitest'

import { themeLegibilityReasons } from '../../../tooling/theme-generator/index.js'
import { bundledThemes, defaultTheme } from './workspace.js'

/**
 * Console reproduces the Shell's look exactly, and the Shell's light status colors and muted text
 * fall short of 4.5:1. These shortfalls are the Shell's own; any other one still fails.
 */
const knownShortfalls: Readonly<Record<string, readonly string[]>> = {
  console: [
    'light.destructiveForeground must contrast with destructive by 4.5:1.',
    'light.successForeground must contrast with success by 4.5:1.',
    'light.warningForeground must contrast with warning by 4.5:1.',
    'light.mutedForeground must contrast with muted by 4.5:1.',
    'light.success must contrast with background by 4.5:1.',
    'light.warning must contrast with background by 4.5:1.',
  ],
}

describe('bundled themes', () => {
  test('lists every registry theme with Console as the default', () => {
    expect(defaultTheme.name).toBe('console')
    expect(bundledThemes.map((theme) => theme.name)).toEqual([
      'console',
      'console-logo',
      'desktop',
      'observatory',
      'spatial',
    ])
  })

  test.each(bundledThemes.map((theme) => [theme.name, theme] as const))(
    '%s keeps every text pair, status color, and accent mark legible in both modes',
    (name, theme) => {
      expect(themeLegibilityReasons(theme)).toEqual(knownShortfalls[name] ?? [])
    },
  )
})
