# `@astrale-os/ui`

Owned React components and semantic themes for Astrale applications.

```bash
pnpm add @astrale-os/ui
```

```css
@import '@astrale-os/ui/theme.css';
@import '@astrale-os/ui/presets/astrale.css';
@import '@astrale-os/ui/tailwind.css';
```

`tailwind.css` is the Tailwind CSS v4 contract for your own markup: it maps `bg-background`,
`border-border`, `font-serif`, `rounded-lg`… and the class-based `dark:` variant onto the `--ui-*`
tokens of the active preset, and defines `font-heading` for titles. Status colors (`bg-success`,
`text-info`, `text-warning-foreground`…) keep fixed semantic hues in every preset; `Badge` exposes them
as the `success`, `info`, and `warning` variants. `theme.css` ships precompiled, with
component rules in `@layer components` so that your utilities always win. Dark mode is class-based:
put `dark` on `<html>` or on any subtree, presets follow.

`presets/astrale.css` is the default theme, Console, in light and dark, with its Geist webfont: the
look Shell, Admin and the domains share, token for token, so they need no theme of their own. The
tokens default to its light mode, so components render as Console until another preset or theme
overrides them. The registry keeps the other themes: Console · Logo, the same look tuned to the
Astrale logo (`astrale ui add theme/console-logo`), and Spatial (`astrale ui add theme/spatial`).

Applications that build their own stylesheet with Tailwind CSS v4 import the source entry instead.
Their Tailwind then compiles the components' classes in the same build as their own, so a component's
state variant (`hover:`, `data-open:`, `data-selected:`...) always comes after its base utility,
even when the application uses that utility too:

```css
@import 'tailwindcss';
@import '@astrale-os/ui/source.css';
@import '@astrale-os/ui/presets/astrale.css';
```

`source.css` brings the package's variants and animations, the `tailwind.css` contract, the tokens
and component-owned rules, and the path of the components for Tailwind to scan. It replaces
`theme.css` and `tailwind.css`: do not import them next to it. `tokens.css` alone holds the `--ui-*`
tokens and component defaults, for plain CSS that reads the tokens without the components.

```tsx
import { Button, Card, CardContent, CardHeader, CardTitle } from '@astrale-os/ui'

export function Welcome() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ready</CardTitle>
      </CardHeader>
      <CardContent>
        <Button>Continue</Button>
      </CardContent>
    </Card>
  )
}
```

Use flat subpaths such as `@astrale-os/ui/button` for the narrowest import. Dependency-heavy
components, higher-level patterns, and blocks are installed as application-owned source with
`astrale ui add`.

`reset.css` is optional and contains the pinned Tailwind Preflight required by upstream defaults,
layered under `base` so component defaults, utilities, and your own unlayered CSS win over it.
`theme.css` never installs that global reset implicitly.

`@astrale-os/ui/brand` draws the Astrale logo: the symbol in safety orange (`#FF5F00`), and the name in
`currentColor`, so it takes the text color of its surface in every preset and in dark mode.
`AstraleMark` is the symbol, `AstraleWordmark` the name, and `AstraleLogo` both
(`layout="horizontal"` by default or `"stacked"`). On a surface where the orange does not hold,
such as a primary button, `tone="mono"` draws the symbol in the text color too. Each is an image named
"Astrale"; pass `aria-hidden` when visible text or the surrounding control already names it, such
as a Home link with its own `aria-label`, so screen readers do not announce the name twice. Size
them with `className` (`size-8`, `h-10 w-auto`). The logo and the Astrale name are trademarks of
Astrale and, unlike the rest of this package, are not licensed under the MIT License. Logo files for
print, slides and social profiles are on [brand.astrale.ai](https://brand.astrale.ai).

```tsx
import { AstraleLogo, AstraleMark } from '@astrale-os/ui/brand'

export function Header() {
  return <AstraleLogo className="h-7 w-auto text-foreground" />
}

export function HomeLink() {
  return (
    <a href="/" aria-label="Astrale Home">
      <AstraleMark aria-hidden className="size-6" />
    </a>
  )
}
```

`AstraleLoader` shows a standard circular spinner in the muted text color,
announced as a status named by `label` (`"Loading"` by default). It stays transparent for the first
400ms of the page, and every loader turns at the page clock's phase, so one that replaces another
continues smoothly. It stays still when reduced motion is enabled. Size it with `[&_svg]:size-6` or similar.

```tsx
import { AstraleLoader } from '@astrale-os/ui/brand'

export function Pending() {
  return <AstraleLoader label="Loading View" className="flex-1" />
}
```

Pages rendered without React (server HTML, static pages) draw the logo from
`@astrale-os/ui/brand/geometry`, which has no dependencies: `logoSvg({ lockup, color })` returns an
SVG document (`color: 'light'` or `'dark'` for the logo on a light or a dark surface,
`'themed'` for an inline logo whose name follows the text color, `'currentColor'` when all of it
does),
`tileSvg(...)` an app icon, and `SYMBOL_PATH` the raw symbol. When such a page cannot load the
preset either, `geistFontFace` from `@astrale-os/ui/fonts/geist-inline` is the preset typeface's
`@font-face` rule with its latin subset inlined (~39 kB); the page's policy then needs
`font-src data:`. `hankenGroteskFontFace` from `@astrale-os/ui/fonts/hanken-grotesk-inline` does the
same for Hanken Grotesk, the typeface of the Spatial theme (~46 kB).

Generated files use fixed colors, exported as `logoColors`: `light` and `dark` (the orange symbol
with the name in ink or in white), and `blue` (`#003B82`, the brand blue), `violet`, `black` and `white` in one
color. `logoSettings` holds the settings the logo is drawn from. The package ships the icons an application serves
itself under `@astrale-os/ui/brand/icons/`, so a new release updates them everywhere. Copy them at
build time and serve them from the application's own origin: browsers look for `/favicon.ico` there,
and MCP clients only trust icons from the server's origin.

Production is orange and development is violet (`brandColors.violet`, `#7C3AED`): an application serves
`tile-orange/` in production and `tile-violet/` in development, so a tab or an app list says which one it
is. Only the icon changes. Buttons, themes and content keep their colors, so development still shows
what production will.

| Folder        | Icon                                       | For                         |
| ------------- | ------------------------------------------ | --------------------------- |
| `tile-blue/`  | The white symbol on the brand blue         | One-color surfaces          |
| `tile-black/` | The white symbol on black                  | The back-office             |
| `tile-orange/` | The white symbol on safety orange, with a smaller disc | Browser tabs, home screens and PWAs of the Astrale apps |
| `tile-violet/` | The same tile on violet | An application running in development |
| `tile-night/` | The orange symbol on the navy of the dark site | Systems that tile every icon on a dark ground |
| `tile-white/` | The orange symbol on white | Systems that tile every icon on a light ground |
| `symbol-orange/` | The orange symbol, transparent background | Light and dark surfaces alike |
| `symbol-blue/`  | The blue symbol, transparent background  | Light surfaces of a client  |
| `symbol-white/` | The white symbol, transparent background | Dark surfaces of a client   |

Each tile folder holds `favicon.svg`, `favicon.ico` (16, 32, 48), `favicon-{16,32,48,96,192,512}.png`
and `apple-touch-icon.png` (180, full bleed); `tile-blue/` adds the macOS app icon,
`icon.icns` and its 1024px `icon.png`. The desktop app's macOS icon, the orange symbol on white,
is on [brand.astrale.ai](https://brand.astrale.ai) (`tile-white/`), not in the package. The orange tile draws
the disc inside the symbol smaller (`logoSettings.symbol.faviconDisc`), so its ring still reads on a 16px tab. The symbol
folders hold `favicon.svg` and `favicon-{16,32,48,96,192,512}.png` only (`symbol-orange/` has a `favicon.ico` too).
The blue and white ones are for a client that draws the icon on its own surface and picks one per
theme, such as MCP `icons` with `theme: 'light'` (blue) and
`theme: 'dark'` (white).

```ts
import favicon from '@astrale-os/ui/brand/icons/tile-blue/favicon-32.png'
```
