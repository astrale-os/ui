import { describe, expect, test } from 'vitest'

import { themeLegibilityReasons } from '../../../tooling/theme-generator/index.js'
import { bundledThemes, defaultTheme } from './workspace.js'

describe('bundled themes', () => {
  test('lists every registry theme with Console as the default', () => {
    expect(defaultTheme.name).toBe('console')
    expect(bundledThemes.map((theme) => theme.name)).toEqual([
      'console',
      'desktop',
      'observatory',
      'spatial',
    ])
  })

  test.each(bundledThemes.map((theme) => [theme.name, theme] as const))(
    '%s keeps every text pair, status color, and accent mark legible in both modes',
    (_name, theme) => {
      expect(themeLegibilityReasons(theme)).toEqual([])
    },
  )
})
