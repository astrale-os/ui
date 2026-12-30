/*
 * The Astrale logo: its geometry, its brand colors, and the SVG documents generated from them. The
 * React components here, the icon set under `icons/`, the brand generator (`brand/` at the
 * repository root) and brand.astrale.ai all draw from this file.
 *
 * The logo and the Astrale name are trademarks of Astrale. Unlike the rest of this package, they are
 * not licensed under the MIT License.
 *
 * The file imports nothing, so the brand generator can run it directly under Node.
 */

/**
 * The settings the logo is drawn from. Everything else in this file follows from them, except the
 * name: `WORDMARK_PATH` is an outline, redrawn with `pnpm brand:name` after a change to `name`.
 */
export const logoSettings = {
  /**
   * The round hole of the symbol and the disc inside it: radii, in the 100-unit design square. A
   * favicon draws a smaller disc (`faviconDisc`), so the ring between them still reads at 16 px.
   */
  symbol: { hole: 26, disc: 18, faviconDisc: 16 },
  /** Thickness taken off every edge of the name's letters, in units of the horizontal lockup. */
  name: { trim: 0.7, scale: 0.690094 },
  /**
   * The traditional orange, a gradient from the top left corner to the bottom right one: the
   * gradient tile. The logo itself is drawn in `brandColors.orange`.
   */
  gradient: [
    { offset: 0, color: '#F7A456' },
    { offset: 0.5, color: '#EA6A3A' },
    { offset: 1, color: '#CC3E2A' },
  ],
} as const

/** The outside edge of the symbol, a rounded nut in a 100-unit design square centred on (50, 50). */
const SYMBOL_OUTLINE =
  'M68.72 10.18A150 150 0 0 0 93.84 53.7A44 44 0 0 1 75.13 86.12A150 150 0 0 0 24.87 86.12A44 44 0 0 1 6.16 53.7A150 150 0 0 0 31.28 10.18A44 44 0 0 1 68.72 10.18Z'

const circle = (radius: number) =>
  `M${50 - radius} 50A${radius} ${radius} 0 1 0 ${50 + radius} 50A${radius} ${radius} 0 1 0 ${50 - radius} 50Z`

/** The symbol with a disc of `disc`: the nut, its hole and the disc inside. Even-odd rule. */
const symbolPath = (disc: number) =>
  SYMBOL_OUTLINE + circle(logoSettings.symbol.hole) + circle(disc)

/** The symbol: the nut, its hole and the disc inside. Fill it with the even-odd rule. */
export const SYMBOL_PATH = symbolPath(logoSettings.symbol.disc)

/** The symbol of a favicon, with the smaller disc that keeps its ring legible on a browser tab. */
export const FAVICON_SYMBOL_PATH = symbolPath(logoSettings.symbol.faviconDisc)

/**
 * "Astrale" outlined in Lexend Bold and thinned by `logoSettings.name.trim`, baseline at y = 0.
 * Fill it with the even-odd rule. Written by `pnpm brand:name`, not by hand.
 */
export const WORDMARK_PATH =
  'M298.41 -75.1H283.97V-1.01H298.41V-75.1ZM1.39 -1.01H16.48L21.37 -14.13Q21.62 -14.79 22.32 -14.79H48.65Q49.35 -14.79 49.6 -14.13L54.49 -1.01H70L42.51 -70.99H29.08L1.39 -1.01ZM149.57 -67.39H135.14V-54.62Q135.14 -54.2 134.85 -53.9Q134.55 -53.61 134.13 -53.61H125.47V-41.23H134.13Q134.55 -41.23 134.85 -40.94Q135.14 -40.64 135.14 -40.22V-1.01H149.57V-40.22Q149.57 -40.64 149.86 -40.94Q150.16 -41.23 150.58 -41.23H160.17V-53.61H150.58Q150.16 -53.61 149.86 -53.9Q149.57 -54.2 149.57 -54.62V-67.39ZM97.1 0.02Q103.46 0.02 108.4 -2.22Q113.31 -4.41 116.08 -8.25Q118.82 -12.06 118.82 -16.97Q118.82 -19.48 118.06 -21.62Q117.3 -23.73 115.79 -25.34Q113.87 -27.46 110.55 -29.01Q107.14 -30.63 102.37 -31.94Q98.43 -33.08 96.15 -33.86Q93.79 -34.66 92.67 -35.34Q91.43 -36.08 90.72 -37.22Q90.02 -38.39 90.02 -39.7Q90.02 -40.98 90.54 -41.98Q91.07 -42.96 92.1 -43.68Q93.09 -44.36 94.46 -44.65Q95.75 -44.93 97.41 -44.93Q99.62 -44.93 102.25 -44.06Q104.83 -43.2 107.23 -41.76Q109.17 -40.6 110.8 -39.19L118.09 -47.34Q115.68 -49.4 112.72 -50.94Q109.29 -52.74 105.28 -53.74Q101.29 -54.74 96.89 -54.74Q92.82 -54.74 89 -53.6Q85.21 -52.46 82.33 -50.31Q79.46 -48.17 77.77 -45.26Q76.1 -42.42 76.1 -38.88Q76.1 -35.8 77.15 -33.37Q78.21 -30.91 80.14 -28.89Q82.27 -26.76 85.66 -25.14Q89.12 -23.49 93.87 -22.27Q97.28 -21.34 99.47 -20.61Q101.72 -19.86 102.74 -19.3Q102.75 -19.29 102.77 -19.28Q105.1 -17.85 105.1 -15.22Q105.1 -13.94 104.58 -12.94Q104.06 -11.97 103.1 -11.27Q102.18 -10.59 100.86 -10.23Q99.6 -9.89 98.02 -9.89Q94.24 -9.89 90.05 -11.44Q86.26 -12.86 83.18 -15.7L74.67 -8.33Q77.99 -4.72 83.34 -2.48Q89.27 0.02 97.1 0.02ZM207.79 -54.01Q206.89 -54.25 205.88 -54.44Q204.38 -54.74 202.63 -54.74Q198.57 -54.74 194.98 -52.8Q191.36 -50.84 188.71 -47.51Q188.7 -47.49 188.68 -47.47Q187.9 -46.59 187.32 -45.72Q187.03 -45.3 186.52 -45.28Q186.1 -45.26 185.79 -45.55Q185.48 -45.83 185.47 -46.25L185.19 -53.61H171.55V-1.01H186.09V-27.36Q186.09 -30.02 186.93 -32.15Q187.77 -34.29 189.23 -35.87Q190.72 -37.48 192.9 -38.33Q195.03 -39.17 197.49 -39.17Q199.66 -39.17 201.69 -38.68Q202.88 -38.39 203.8 -38L207.79 -54.01ZM235.23 -0.08Q238.77 -0.08 241.9 -1.17Q245.05 -2.25 247.59 -4.11Q249.46 -5.48 250.93 -7.15Q251.23 -7.49 251.69 -7.49Q252.11 -7.49 252.41 -7.2Q252.7 -6.9 252.7 -6.48V-1.01H267.34V-53.61H253.01V-48.03Q253.01 -47.53 252.62 -47.23Q252.29 -46.97 251.87 -47.02Q251.46 -47.08 251.2 -47.41Q249.83 -49.18 247.97 -50.74Q245.64 -52.59 242.57 -53.66Q239.49 -54.74 235.75 -54.74Q228.95 -54.74 223.66 -51.25Q218.33 -47.75 215.26 -41.62Q212.18 -35.45 212.18 -27.36Q212.18 -19.47 215.26 -13.26Q218.33 -7.07 223.51 -3.57Q228.65 -0.08 235.23 -0.08ZM339.12 0.02Q342.7 0.02 346.35 -0.84Q349.99 -1.68 353.49 -3.38Q356.57 -4.88 359.35 -7.16L352.78 -16.46Q349.95 -14.4 347.45 -13.45Q344.56 -12.36 340.87 -12.36Q335.59 -12.36 331.72 -14.32Q327.8 -16.3 325.79 -19.97Q324.81 -21.61 324.26 -23.47Q324.22 -23.61 324.22 -23.76Q324.22 -24.18 324.51 -24.48Q324.81 -24.77 325.23 -24.77H361.79L361.87 -28.22Q362.07 -33.99 360.28 -38.84Q358.5 -43.69 355.15 -47.23Q351.8 -50.78 347.21 -52.76Q342.61 -54.74 337.06 -54.74Q331.19 -54.74 326.29 -52.7Q321.4 -50.67 317.84 -46.97Q314.28 -43.26 312.29 -38.2Q310.3 -33.14 310.3 -27.05Q310.3 -19.2 313.87 -13.11Q317.43 -7.03 323.87 -3.51Q330.33 0.02 339.12 0.02ZM27.26 -25.94H43.82Q44.24 -25.94 44.54 -26.23Q44.83 -26.53 44.83 -26.95Q44.83 -27.13 44.77 -27.31L41.17 -36.87Q40.35 -39.01 39.53 -41.46Q38.72 -43.92 37.9 -46.59Q37.9 -46.6 37.89 -46.61Q37.18 -48.75 36.56 -50.89Q36.45 -51.29 36.08 -51.5Q35.71 -51.7 35.31 -51.58Q34.79 -51.43 34.62 -50.92Q33.9 -48.65 33.28 -46.6Q32.47 -44.16 31.55 -41.76Q30.63 -39.33 29.79 -36.74L26.31 -27.3Q26.16 -26.91 26.34 -26.53Q26.51 -26.14 26.91 -26Q27.08 -25.94 27.26 -25.94ZM325.23 -32.01H347.66Q348.08 -32.01 348.38 -32.3Q348.67 -32.6 348.67 -33.02V-33.12Q348.67 -33.16 348.67 -33.2Q348.44 -36.04 346.89 -38.28Q345.36 -40.49 342.86 -41.74Q340.39 -42.98 337.27 -42.98Q332.99 -42.98 329.93 -41.25Q326.82 -39.51 325.25 -36.23Q324.57 -34.79 324.24 -33.23Q324.15 -32.82 324.38 -32.47Q324.61 -32.12 325.02 -32.03Q325.12 -32.01 325.23 -32.01ZM239.76 -11.95Q243.86 -11.95 246.88 -13.85Q249.91 -15.76 251.58 -19.26Q253.22 -22.71 253.22 -27.36Q253.22 -32.01 251.58 -35.46Q249.91 -38.96 246.89 -40.91Q243.87 -42.87 239.76 -42.87Q235.76 -42.87 232.77 -40.91Q229.82 -38.95 228.14 -35.46Q226.51 -32.01 226.51 -27.36Q226.51 -22.71 228.14 -19.26Q229.82 -15.76 232.78 -13.86Q235.76 -11.95 239.76 -11.95Z'

/** The logo until December 2026: a hole without a disc. Kept for the files already published. */
export const LEGACY_SYMBOL_PATH = SYMBOL_OUTLINE + circle(22)

/**
 * "Astrale" outlined in Lexend Bold, baseline at y = 0, cap height 72: the name until December 2026,
 * and the outline `WORDMARK_PATH` is thinned from.
 */
export const LEGACY_WORDMARK_PATH =
  'M17.18 0L-0.10 0L28.39-72.00L43.20-72.00L71.49 0L53.79 0L48.65-13.78L22.32-13.78L17.18 0ZM27.26-26.95L43.82-26.95L40.22-36.51Q39.39-38.67 38.57-41.14Q37.75-43.61 36.93-46.29L36.93-46.29Q36.21-48.45 35.59-50.61L35.59-50.61Q34.87-48.34 34.25-46.29L34.25-46.29Q33.43-43.82 32.50-41.40Q31.58-38.98 30.75-36.41L30.75-36.41L27.26-26.95ZM97.10 1.03L97.10 1.03Q89.07 1.03 82.95-1.54Q76.83-4.11 73.23-8.43L73.23-8.43L83.21-17.07Q86.40-13.89 90.41-12.39Q94.42-10.90 98.02-10.90L98.02-10.90Q99.46-10.90 100.59-11.21Q101.73-11.52 102.50-12.09Q103.27-12.65 103.68-13.42Q104.09-14.19 104.09-15.22L104.09-15.22Q104.09-17.28 102.24-18.41L102.24-18.41Q101.31-18.93 99.15-19.65Q96.99-20.37 93.60-21.29L93.60-21.29Q88.77-22.53 85.22-24.22Q81.67-25.92 79.41-28.18L79.41-28.18Q77.35-30.34 76.22-32.97Q75.09-35.59 75.09-38.88L75.09-38.88Q75.09-42.69 76.89-45.77Q78.69-48.86 81.72-51.12Q84.75-53.38 88.71-54.57Q92.67-55.75 96.89-55.75L96.89-55.75Q101.42-55.75 105.53-54.72Q109.65-53.69 113.19-51.84Q116.74-49.99 119.52-47.42L119.52-47.42L110.88-37.75Q109.03-39.50 106.71-40.89Q104.40-42.27 101.93-43.10Q99.46-43.92 97.41-43.92L97.41-43.92Q95.86-43.92 94.68-43.66Q93.50-43.41 92.67-42.84Q91.85-42.27 91.44-41.50Q91.03-40.73 91.03-39.70L91.03-39.70Q91.03-38.67 91.59-37.75Q92.16-36.82 93.19-36.21L93.19-36.21Q94.22-35.59 96.48-34.82Q98.74-34.05 102.65-32.91L102.65-32.91Q107.49-31.58 110.98-29.93Q114.48-28.29 116.54-26.02L116.54-26.02Q118.18-24.27 119.01-21.96Q119.83-19.65 119.83-16.97L119.83-16.97Q119.83-11.73 116.90-7.66Q113.97-3.60 108.82-1.29Q103.68 1.03 97.10 1.03ZM150.58 0L134.13 0L134.13-40.22L124.46-40.22L124.46-54.62L134.13-54.62L134.13-68.40L150.58-68.40L150.58-54.62L161.18-54.62L161.18-40.22L150.58-40.22L150.58 0ZM187.10 0L170.54 0L170.54-54.62L186.17-54.62L186.48-46.29Q187.10-47.21 187.92-48.14L187.92-48.14Q190.70-51.63 194.50-53.69Q198.31-55.75 202.63-55.75L202.63-55.75Q204.48-55.75 206.07-55.44Q207.67-55.13 209.01-54.72L209.01-54.72L204.48-36.51Q203.35-37.23 201.45-37.70Q199.54-38.16 197.49-38.16L197.49-38.16Q195.22-38.16 193.27-37.39Q191.31-36.62 189.98-35.18Q188.64-33.74 187.87-31.78Q187.10-29.83 187.10-27.36L187.10-27.36L187.10 0ZM235.23 0.93L235.23 0.93Q228.34 0.93 222.94-2.73Q217.54-6.38 214.35-12.81Q211.17-19.23 211.17-27.36L211.17-27.36Q211.17-35.69 214.35-42.07Q217.54-48.45 223.10-52.10Q228.65-55.75 235.75-55.75L235.75-55.75Q239.66-55.75 242.90-54.62Q246.14-53.49 248.61-51.53L248.61-51.53Q250.56-49.89 252-48.03L252-48.03L252-54.62L268.35-54.62L268.35 0L251.69 0L251.69-6.48Q250.15-4.73 248.19-3.29L248.19-3.29Q245.52-1.34 242.23-0.21Q238.94 0.93 235.23 0.93ZM239.76-12.96L239.76-12.96Q243.57-12.96 246.34-14.71Q249.12-16.46 250.66-19.70Q252.21-22.94 252.21-27.36Q252.21-31.78 250.66-35.02Q249.12-38.26 246.34-40.06Q243.57-41.86 239.76-41.86L239.76-41.86Q236.06-41.86 233.33-40.06Q230.61-38.26 229.06-35.02Q227.52-31.78 227.52-27.36Q227.52-22.94 229.06-19.70Q230.61-16.46 233.33-14.71Q236.06-12.96 239.76-12.96ZM299.42 0L282.96 0L282.96-76.11L299.42-76.11L299.42 0ZM339.12 1.03L339.12 1.03Q330.07 1.03 323.38-2.62Q316.70-6.27 312.99-12.60Q309.29-18.93 309.29-27.05L309.29-27.05Q309.29-33.33 311.35-38.57Q313.41-43.82 317.11-47.67Q320.81-51.53 325.90-53.64Q330.99-55.75 337.06-55.75L337.06-55.75Q342.82-55.75 347.61-53.69Q352.39-51.63 355.89-47.93Q359.38-44.23 361.23-39.19Q363.09-34.15 362.88-28.18L362.88-28.18L362.78-23.76L325.23-23.76Q325.75-22.01 326.67-20.47L326.67-20.47Q328.53-17.07 332.18-15.22Q335.83-13.37 340.87-13.37L340.87-13.37Q344.37-13.37 347.09-14.40Q349.82-15.43 353.01-17.90L353.01-17.90L360.72-6.99Q357.53-4.22 353.93-2.47Q350.33-0.72 346.58 0.15Q342.82 1.03 339.12 1.03ZM325.23-33.02L325.23-33.02L347.66-33.02L347.66-33.12Q347.45-35.69 346.06-37.70Q344.67-39.70 342.41-40.83Q340.15-41.97 337.27-41.97L337.27-41.97Q333.26-41.97 330.43-40.37Q327.60-38.78 326.16-35.79L326.16-35.79Q325.54-34.46 325.23-33.02Z'

/**
 * The solid colors of the brand. `orange` is the safety orange of the symbol, and `blue` the brand
 * blue; both are fixed apart from any theme. `violet` marks what runs in development, where production
 * is orange: the icon of a development app, never a button or a theme.
 */
export const brandColors = {
  orange: '#FF5F00',
  blue: '#003B82',
  violet: '#7C3AED',
  black: '#000000',
  white: '#FFFFFF',
} as const

export type BrandColor = keyof typeof brandColors

/** The surfaces a logo file can be set on: the brand colors and the navy of the dark site. */
export const backgroundColors = { ...brandColors, night: '#080F24' } as const

export type BackgroundColor = keyof typeof backgroundColors

/**
 * The colors of generated logo files. `light` and `dark` are the logo itself, for a light and for a
 * dark surface: the symbol in orange, the name in ink or in white. The others draw all of it in one
 * color, for a surface or a print where the orange does not hold.
 */
export const logoColors = {
  light: { symbol: brandColors.orange, name: '#14171D' },
  dark: { symbol: brandColors.orange, name: brandColors.white },
  blue: { symbol: brandColors.blue, name: brandColors.blue },
  violet: { symbol: brandColors.violet, name: brandColors.violet },
  black: { symbol: brandColors.black, name: brandColors.black },
  white: { symbol: brandColors.white, name: brandColors.white },
} as const satisfies Record<string, { symbol: string; name: string }>

export type LogoColor = keyof typeof logoColors

type Part = 'symbol' | 'name'

interface Shape {
  readonly part: Part
  readonly d: string
  readonly transform: string
}

export interface Lockup {
  readonly width: number
  readonly height: number
  readonly shapes: readonly Shape[]
  /** Clear space around the lockup when it is set on a background, in lockup units. */
  readonly clearSpace: number
}

const symbol = (transform: string): Shape => ({ part: 'symbol', d: SYMBOL_PATH, transform })
const wordmark = (transform: string): Shape => ({ part: 'name', d: WORDMARK_PATH, transform })

export const lockups = {
  /** The symbol alone, centred in a square. */
  symbol: {
    width: 87.68,
    height: 87.68,
    shapes: [symbol('translate(-6.16 -2.21)')],
    clearSpace: 26.3,
  },
  /** The name alone. */
  wordmark: {
    width: 363,
    height: 77.14,
    shapes: [wordmark('translate(0.1 76.11)')],
    clearSpace: 90.75,
  },
  /** The symbol beside the name: the primary lockup. */
  horizontal: {
    width: 363.83,
    height: 80.14,
    shapes: [
      symbol('translate(-6.16 -5.98)'),
      wordmark(`translate(113.4 64.91) scale(${logoSettings.name.scale})`),
    ],
    clearSpace: 90.96,
  },
  /** The symbol over the name. */
  stacked: {
    width: 145.46,
    height: 133.49,
    shapes: [symbol('translate(22.73 -5.98)'), wordmark('translate(0.04 133.08) scale(0.4007)')],
    clearSpace: 36.36,
  },
} as const satisfies Record<string, Lockup>

export type LockupName = keyof typeof lockups

/** The symbol's own bounds inside its design square, to centre it on a tile. */
const SYMBOL_BOUNDS = { x: 6.16, y: 5.98, width: 87.68, height: 80.14 } as const

/**
 * The height of the centre of the symbol's ring, which is also its centre of mass: the middle of the
 * design square, 3.95 units below the middle of the symbol's bounds.
 */
const SYMBOL_RING_Y = 50

/** The colors of a logo inlined in a page, where it follows the text color of its surface. */
export type InlineColor = 'themed' | 'currentColor'

export interface LogoOptions {
  readonly lockup: LockupName
  /**
   * The colors of a file, or, for an SVG inlined in a page: `themed`, the symbol in orange and
   * the name in the text color, as the React components draw it, or `currentColor`, the whole logo in
   * the text color.
   */
  readonly color: LogoColor | InlineColor
  /** A solid surface behind the lockup, or none. Defaults to none. */
  readonly background?: BackgroundColor | 'transparent'
  /** Space around the lockup, in lockup units. Defaults to its clear space on a background, 0 without. */
  readonly padding?: number
  /** Draws the logo as it was until December 2026. Defaults to false. */
  readonly legacy?: boolean
  /** Draws the symbol in the traditional gradient, as until the safety orange. Defaults to false. */
  readonly gradient?: boolean
}

const GRADIENT_ID = 'astrale-gradient'

const gradientDefinition = `<linearGradient id="${GRADIENT_ID}" x1="0" y1="0" x2="1" y2="1">${logoSettings.gradient
  .map(({ offset, color }) => `<stop offset="${offset}" stop-color="${color}"/>`)
  .join('')}</linearGradient>`

interface PartOptions {
  readonly legacy?: boolean
  /** The symbol with its favicon disc. */
  readonly favicon?: boolean
  /** The symbol in the traditional gradient where it would be orange. */
  readonly gradient?: boolean
}

/** One part of the logo as an SVG path, and the gradient it is filled with, if any. */
function drawPart(
  part: Part,
  color: LogoColor | InlineColor,
  transform: string,
  { legacy = false, favicon = false, gradient = false }: PartOptions = {},
) {
  const orange =
    color === 'themed'
      ? { symbol: brandColors.orange, name: 'currentColor' }[part]
      : color === 'currentColor'
        ? color
        : logoColors[color][part]
  const shaded = gradient && part === 'symbol' && orange === brandColors.orange
  const paint = shaded ? `url(#${GRADIENT_ID})` : orange
  // The legacy name is outlined for the nonzero rule.
  const rule = legacy && part === 'name' ? '' : ' fill-rule="evenodd"'
  const d =
    part === 'symbol'
      ? legacy
        ? LEGACY_SYMBOL_PATH
        : favicon
          ? FAVICON_SYMBOL_PATH
          : SYMBOL_PATH
      : legacy
        ? LEGACY_WORDMARK_PATH
        : WORDMARK_PATH
  return `${shaded ? gradientDefinition : ''}<path fill="${paint}"${rule} transform="${transform}" d="${d}"/>`
}

/** A lockup as a standalone SVG document, at one CSS pixel per lockup unit. */
export function logoSvg({
  lockup,
  color,
  background = 'transparent',
  padding,
  legacy = false,
  gradient = false,
}: LogoOptions): string {
  if (color !== 'currentColor' && color !== 'themed') assertContrast(color, background)
  const { width, height, shapes, clearSpace } = lockups[lockup] as Lockup
  const space = padding ?? (background === 'transparent' ? 0 : clearSpace)
  const outerWidth = width + 2 * space
  const outerHeight = height + 2 * space
  const surface =
    background === 'transparent'
      ? ''
      : `<rect width="${round(outerWidth)}" height="${round(outerHeight)}" fill="${backgroundColors[background]}"/>`
  const drawing = shapes
    .map(({ part, transform }) =>
      drawPart(part, color, `translate(${round(space)} ${round(space)}) ${transform}`, {
        legacy,
        gradient,
      }),
    )
    .join('')
  return svgDocument(outerWidth, outerHeight, surface + drawing)
}

export interface TileOptions {
  /** Side of the square canvas, in pixels. */
  readonly size: number
  readonly color: LogoColor
  /**
   * The tile's color, `gradient` for the traditional orange (`logoSettings.gradient`), or none: the
   * bare symbol on a transparent square.
   */
  readonly background: TileBackground
  /** Corner radius over the tile side; 0 draws a square. */
  readonly radius: number
  /** Symbol width over the tile side. */
  readonly glyph: number
  /** Transparent margin between the canvas edge and the tile, in pixels (the macOS icon grid). */
  readonly inset?: number
  /**
   * How far the symbol is raised from the centre of its bounds toward the centre of its ring, which
   * sits lower: 0 centres the bounds on the tile, 1 the ring. The symbol is wider at the bottom, so
   * centring its bounds leaves it looking low on a large tile. Defaults to 0.
   */
  readonly optical?: number
  /**
   * The color of a hairline just inside the tile's edge, a 206th of its side: 4px on the macOS icon.
   * A white tile needs one to show on a white window. Defaults to none.
   */
  readonly edge?: string
  /** Draws the symbol with its smaller favicon disc (`logoSettings.symbol.faviconDisc`). */
  readonly favicon?: boolean
  /** Draws the symbol as it was until December 2026. Defaults to false. */
  readonly legacy?: boolean
  /** Draws an orange symbol in the traditional gradient, as until the safety orange. */
  readonly gradient?: boolean
}

/** What a tile can be filled with: a surface color, the traditional orange gradient, or nothing. */
export type TileBackground = BackgroundColor | 'gradient' | 'transparent'

/** The symbol centred on a solid tile, or on a transparent square: an app icon or a favicon. */
export function tileSvg({
  size,
  color,
  background,
  radius,
  glyph,
  inset = 0,
  optical = 0,
  edge,
  favicon = false,
  legacy = false,
  gradient = false,
}: TileOptions): string {
  assertContrast(color, background)
  const side = size - 2 * inset
  const scale = (side * glyph) / SYMBOL_BOUNDS.width
  const x = inset + (side - SYMBOL_BOUNDS.width * scale) / 2 - SYMBOL_BOUNDS.x * scale
  const raise = optical * (SYMBOL_RING_Y - (SYMBOL_BOUNDS.y + SYMBOL_BOUNDS.height / 2)) * scale
  const y = inset + (side - SYMBOL_BOUNDS.height * scale) / 2 - SYMBOL_BOUNDS.y * scale - raise
  const corner = radius > 0 ? ` rx="${round(side * radius)}"` : ''
  const surface =
    background === 'transparent'
      ? ''
      : background === 'gradient'
        ? `${gradientDefinition}<rect x="${round(inset)}" y="${round(inset)}" width="${round(side)}" height="${round(side)}"${corner} fill="url(#${GRADIENT_ID})"/>`
        : `<rect x="${round(inset)}" y="${round(inset)}" width="${round(side)}" height="${round(side)}"${corner} fill="${backgroundColors[background]}"/>`
  const hairline = side / 206
  const outline =
    edge === undefined
      ? ''
      : `<rect x="${round(inset + hairline / 2)}" y="${round(inset + hairline / 2)}" width="${round(side - hairline)}" height="${round(side - hairline)}"${radius > 0 ? ` rx="${round(side * radius - hairline / 2)}"` : ''} fill="none" stroke="${edge}" stroke-width="${round(hairline)}"/>`
  return svgDocument(
    size,
    size,
    surface +
      outline +
      drawPart('symbol', color, `translate(${round(x)} ${round(y)}) scale(${round(scale, 4)})`, {
        legacy,
        favicon,
        gradient: gradient && background !== 'gradient',
      }),
  )
}

/**
 * Why a logo cannot sit on a background, or null when it can. Blue and black are too close to read
 * on each other (2:1), and so is the orange symbol on the brand blue: the logo goes in white there.
 * On an orange tile, solid or gradient, and on a violet one, only white reads.
 */
export function contrastProblem(color: LogoColor, background: TileBackground): string | null {
  if (background === 'transparent') return null
  const needsWhite =
    color === 'light' || color === 'blue' || color === 'violet' || color === 'black'
  const readable =
    background === 'orange' || background === 'gradient' || background === 'violet'
      ? color === 'white'
      : needsWhite
        ? background === 'white'
        : background !== 'white' && !(color === 'dark' && background === 'blue')
  return readable ? null : `A ${color} logo lacks contrast on a ${background} background.`
}

function assertContrast(color: LogoColor, background: TileBackground): void {
  const problem = contrastProblem(color, background)
  if (problem !== null) throw new Error(problem)
}

/**
 * The name of a generated logo file, without its extension. The symbol alone is the same for light
 * and dark surfaces, so it is named after its orange, or its gradient in the files drawn before.
 */
export function logoFileName(
  lockup: LockupName | 'tile',
  color: LogoColor,
  background: TileBackground,
  gradient = false,
): string {
  const twoColors = logoColors[color].name !== logoColors[color].symbol
  const symbolName = gradient ? 'gradient' : 'orange'
  const shown = twoColors && (lockup === 'symbol' || lockup === 'tile') ? symbolName : color
  return `astrale-${lockup}-${shown}${background === 'transparent' ? '' : `-on-${background}`}`
}

function svgDocument(width: number, height: number, body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${round(width)} ${round(height)}" width="${round(width)}" height="${round(height)}">${body}</svg>\n`
}

function round(value: number, digits = 2): number {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}
