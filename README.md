<img src="icon.png" width="64" height="64" alt="">

# Astrale UI

Astrale UI is one public React runtime package, an owned shadcn-compatible source registry, and its
narrow ecosystem control-plane Domain.

- `@astrale-os/ui` provides accessible runtime components and semantic theme contracts.
- `component/*` registry items provide exact dependency-heavy or app-owned component source.
- `pattern/*` registry items provide reusable controlled interaction and presentation source.
- `block/*` registry items provide complete, off-the-shelf feature-region source.
- `theme/*` registry items provide portable light/dark character source that projects to CSS.
- `astrale ui` initializes projects and installs source from one immutable release snapshot.
- `ui.astrale.ai` owns authenticated, idempotent UI requests without copying registry or search data.

Base UI is the internal behavioral engine and Nova is the pinned shadcn style profile. Neither is
part of Astrale's public API. Runtime components preserve stable `data-slot` anatomy and expose
their relevant parts; installed patterns, blocks, and themes belong to the host application.
Compositions expose root `className`, `style`, controlled state, and injected actions; themes expose
the complete semantic token vocabulary in editable CSS.

## Install

```bash
pnpm add @astrale-os/ui
astrale ui init --preset astrale
```

Import the semantic theme, one character preset, and the Tailwind contract for your own markup:

```css
@import '@astrale-os/ui/theme.css';
@import '@astrale-os/ui/presets/astrale.css';
@import '@astrale-os/ui/tailwind.css';
```

`tailwind.css` restates the `@theme inline` mapping (`bg-background`, `border-border`,
`bg-success`, `text-warning`, `font-serif`, radii, class-based `dark:`) on the `--ui-*` tokens; the precompiled `theme.css`
keeps its component rules in `@layer components`, below your `utilities` layer.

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

The exact pinned Tailwind Preflight is deliberately opt-in through the reset:

```css
@import '@astrale-os/ui/reset.css';
```

Use the curated root or a flat component subpath:

```tsx
import { Button } from '@astrale-os/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@astrale-os/ui/card'
```

Install consumer-owned compositions without adding them to the runtime package:

```bash
astrale ui search "editable chart with export"
astrale ui search "line chart" --json
astrale ui add component/chart component/sidebar
astrale ui add pattern/calendar/range-basic block/dashboard/overview
astrale ui add theme/spatial
astrale ui doctor
```

The playground can also export a custom theme as JSON plus CSS. Install the exported CSS from the
project root with one command:

```bash
astrale ui add ./my-theme.css
```

Ordinary add never overwrites local edits. The project lock records the exact npm version, Git tag,
commit SHA, shadcn/Base UI versions, preset, and installed file hashes.

An installed item type-checks in a strict TypeScript project with what it installs: the npm packages
its source imports and, for a package that ships no declarations, the matching `@types/*` package as
a dev dependency. React and React DOM, with their declarations, belong to the host project.

## Repository ownership

```text
packages/ui/                 one public runtime package
  src/action/                actions and toggles
  src/content/               content presentation
  src/disclosure/            reveal/collapse behavior
  src/feedback/              alerts, progress, toast, loading
  src/input/                 form controls
  src/layout/                layout behavior
  src/menu/                  menus and command surfaces
  src/navigation/            navigation structures
  src/overlay/               dialogs, sheets, popovers
  src/theme/                 reset, semantic theme, character presets
registry/
  components/                 exact installable component source
  patterns/<family>/         multiple controlled variants per family
  blocks/<family>/           complete application-region compositions
  themes/                    portable documents and generated consumer-owned CSS
playground/                  complete living catalog and theme-authoring workbench
domain/                      independently deployable UI request control-plane Domain
tooling/theme-document/      portable admission and deterministic CSS projection
.history/public-ui-v1/       migration goal, decisions, defects, and acceptance ledgers
```

Application product policy such as docks, taskbars, windows, routing, arbitrary data fetching,
storage, and analytics does not belong in the runtime or registry. `domain/` is the explicit owner
for the UI ecosystem's authenticated request coordination and SDK-backed graph behavior.

## Development

```bash
bash scripts/setup/setup.sh
pnpm playground:dev
pnpm verify
pnpm qualify
```

`pnpm playground:dev` resolves runtime components, theme CSS, and presets directly to their source
owners, so library edits update through Vite HMR without a package rebuild.

The current provider census and exact source proofs live under `tooling/upstream/providers/`.
Shadcn is an intake provider rather than a permanent public API; provider addresses such as
`@ss-components/input-02` fit the same crosswalk and provenance contract.

`pnpm qualify` covers contracts, component behavior, portable themes, the source registry, a clean
packed-package consumer and tree-shaking budget, the playground build, and Chromium
accessibility/interaction tests.

`@astrale-os/ui` is the repository's only Release Please component and public npm package, using
`v<version>` tags. Its trusted workflow admits the exact tag, SHA, and package version before public
npm publication and contains no token fallback. The private `domain/` workspace deploys each release
as one immutable deployment in the platform dispatch namespace (`pnpm --dir domain run deploy
<environment>`); operators install a printed deployment URL into each target Kernel
(`domain/README.md`).

## License

MIT

See [agent setup](scripts/setup/README.md) for cloud preparation and verification.
