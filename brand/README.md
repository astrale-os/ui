# Brand generator

Generates Astrale logo files from the geometry and colors in
`packages/ui/src/brand/geometry.ts`, the same source the `@astrale-os/ui/brand` components draw from.
This folder is repository tooling: it is not published, only what it generates is.

## The logo and its settings

`logoSettings` in `geometry.ts` holds every choice behind the logo, so it can be redrawn or adjusted:

| Setting         | Value                                   | What it does                                                        |
| --------------- | --------------------------------------- | ------------------------------------------------------------------- |
| `symbol.hole`   | `26`                                    | Radius of the round hole. It was 22: the edge around it is thinner  |
| `symbol.disc`   | `18`                                    | Radius of the disc in the hole, which leaves an empty ring of 8     |
| `symbol.faviconDisc` | `16`                              | The disc of the favicons, smaller so the ring reads at 16px         |
| `name.trim`     | `0.7`                                   | Thickness taken off every edge of the letters, in lockup units      |
| `gradient`      | `#F7A456`, `#EA6A3A` (half), `#CC3E2A`  | The traditional orange: the gradient tile, on brand.astrale.ai only |

The symbol's color is `brandColors.orange`, safety orange `#FF5F00`.

## Orange is production, violet is development

What runs in development carries the logo in `brandColors.violet`, `#7C3AED`: the tab icon of a
development build (`tile-violet/`), and the logo of a development app registered with another service,
such as a GitHub App. It applies to icons only, never to buttons, themes or content. It is an internal
mark, so brand.astrale.ai does not publish it.

The logos of the GitHub Apps are the white symbol on a square of the color, at 96% of its width. GitHub
sets the logo in the middle of a circle, at 30px of its 56, and fills the rest with the app's "Badge
background color": give it the same color (`FF5F00`, or `7C3AED` in development), or the square shows.

```bash
pnpm brand --lockup tile --color white --background orange --radius 0 --glyph 0.96 --optical 0.5 --format png --size 1024
pnpm brand --lockup tile --color white --background violet --radius 0 --glyph 0.96 --optical 0.5 --format png --size 1024
```

The symbol is a nut in a 100-unit square centred on (50, 50); its outside edge has not changed. The
name is "Astrale" in Lexend Bold, outlined (`LEGACY_WORDMARK_PATH`), then thinned. In color, the name is
`#14171D` on light surfaces and white on dark ones; the symbol keeps its orange on both.

To change the logo:

1. Edit `logoSettings` or `brandColors`. The symbol and its colors follow at once.
2. After a change to `name`, run `pnpm brand:name` (it needs [uv](https://docs.astral.sh/uv/)): it
   redraws `WORDMARK_PATH` from the Lexend outline. `name.py` says how.
3. Run `pnpm brand:build`, and bump `VERSION` in `site.mjs` (see below).

The logo until December 2026 (a hole of 22 without a disc, the name not thinned, no gradient) stays
available: `--legacy` here, `legacy: true` in `logoSvg` and `tileSvg`, and `/v1/` on brand.astrale.ai.

## One file, on demand

```bash
pnpm brand --lockup horizontal --color light
pnpm brand --lockup horizontal --color dark --background night --format png --size 800,1600
pnpm brand --lockup tile --color white --background blue --format icns
pnpm brand --help
```

| Option         | Values                                                     |
| -------------- | ---------------------------------------------------------- |
| `--lockup`     | `symbol`, `wordmark`, `horizontal`, `stacked`, `tile`      |
| `--color`      | `light` and `dark` (the logo on a light or a dark surface), or one color: `blue` (`#003B82`), `violet` (`#7C3AED`), `black`, `white` |
| `--background` | `transparent`, `orange` (`#FF5F00`), `blue`, `violet`, `black`, `white`, `night` (`#080F24`) |
| `--format`     | `svg`, `png`, `ico` and `icns` (the last two with `tile`)  |
| `--size`       | PNG width, or a comma-separated list; the side of a tile   |
| `--padding`    | Space around a lockup; defaults to its clear space on a background |
| `--radius`     | Tile corner radius over its side (`0.225`)                 |
| `--glyph`      | Symbol width over the tile side (`0.68`)                   |
| `--optical`    | How far a tile's symbol is raised to look centred, from `0` to `1` (`0`) |
| `--legacy`     | The logo until December 2026, in `blue`, `black` or `white` |
| `--out`        | Output directory, relative to where the command runs       |

Colors are limited to the brand palette, and a logo is refused on a background it does not read on. The
playground's **Logo** sheet does the same in the browser, for SVG and PNG.

## The icon set

`pnpm brand:build` writes the icons applications serve to `packages/ui/src/brand/icons/`, published
as `@astrale-os/ui/brand/icons/`. `pnpm brand:check` (part of `pnpm verify`) fails when the committed
set no longer matches the geometry, the colors or the renderer, or when a file was edited by hand.
Change the set in `icons.mjs`, then run `pnpm brand:build` and commit the result.

The macOS icons sit on Apple's 1024px grid, an 824px tile. The white tile's, the desktop app's icon,
draws the symbol at 74% of the tile, as the apps beside it in the Dock draw theirs, and raises it
halfway from the centre of its bounds to the centre of its ring (`optical: 0.5` in `tileSvg`), so it
looks centred. A hairline just inside its edge (`edge` in `tileSvg`) keeps it visible on a white window.
The gradient tile's is drawn the same, without the hairline. The blue tile's keeps 60%.

PNG rendering uses `@resvg/resvg-js`; ICO and ICNS files are assembled in `raster.mjs`, so the
generator runs the same on Linux CI and macOS.

## brand.astrale.ai

`pnpm brand:site` builds the public brand site into `brand/dist/`: every lockup in every allowed
color and background (SVG, and PNG at the usual widths), social profile formats, the app icon set,
a zip of everything and an index page with the usage rules. Files live under `/v4/`; bump
`VERSION` in `site.mjs` whenever a published file changes, so links already shared keep working. A
deployment replaces the whole site, so the build also writes `/v3/`, `/v2/` and `/v1/`, byte for byte
as they were: a new version must keep writing the ones before it (`gradient: true` in `logoSvg` and
`tileSvg`, `iconSet({ v3: true })`). `/v3/` is the logo in its gradient, before the safety orange;
`/v2/` differs from it only in the night tile's macOS icon, which then drew the symbol at 60% of the tile.

Cloudflare deploys the site (`brand/cloudflare.config.ts`, Worker `astrale-brand`) through Workers
Builds, connected to this repository: on each push to main that changes `brand/` or
`packages/ui/src/brand/`, it runs `pnpm install --frozen-lockfile && pnpm brand:site` (build variable `NODE_VERSION=26`), then
`cd brand && npx --yes cf@1.1.0 deploy dist`. The build settings live on the Worker in the
Cloudflare dashboard (Settings > Build), and no Cloudflare credential is stored in GitHub.
`.github/workflows/brand.yml` only checks that the site still builds, on pull requests and on main.
