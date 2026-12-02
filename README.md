<img src="src/app/icon.svg" alt="Planar UI" width="48" height="48">

# Planar UI

Copy-paste design system for React 19 and Vue 3. Base UI & Reka UI for behavior. Warm paper chrome in your repo.

![Version](https://img.shields.io/github/v/tag/AloneDay-91/Planar-UI?label=version&color=171717&style=flat-square)![Stars](https://img.shields.io/github/stars/AloneDay-91/Planar-UI?style=flat-square&color=171717)![Last commit](https://img.shields.io/github/last-commit/AloneDay-91/Planar-UI?style=flat-square&color=555)![Next.js 16](https://img.shields.io/badge/Next.js-16-171717?style=flat-square)![React 19](https://img.shields.io/badge/React-19-171717?style=flat-square)![Vue 3](https://img.shields.io/badge/Vue-3-171717?style=flat-square)![Tailwind CSS 4](https://img.shields.io/badge/Tailwind-v4-171717?style=flat-square)![Base UI](https://img.shields.io/badge/Base_UI-1.8-171717?style=flat-square)

[Documentation](https://ui.elouanb.fr/docs) · [Components](https://ui.elouanb.fr/docs/components) · [Blocks](https://ui.elouanb.fr/blocks) · [Shaders](https://ui.elouanb.fr/shaders) · [Customize](https://ui.elouanb.fr/customize) · [Changelog](https://ui.elouanb.fr/docs/changelog)

---

You do not consume a UI package. You copy the source directly into your project. [Base UI](https://base-ui.com/react/overview/quick-start) (React) and [Reka UI](https://reka-ui.com/) (Vue) handle focus, keyboard navigation, and portals. Planar handles style: ink on paper, semantic OKLCH tokens, Inter, and Fraunces on the wordmark.

Architecture follows the [shadcn/ui](https://ui.shadcn.com/docs/installation) model (CVA, tokens, `cn()`) with its own CLI (`@aloneday/planarui`), theme studio, WebGL shaders, and MCP server. Visual language from [elouanb.fr](https://elouanb.fr/).

## Features

- **157 React & 158 Vue 3 components** — primitives, extended forms, data visualizations, SaaS flows, and AI patterns
- **Copy-paste ownership** — every component lives in your repository (`src/components/ui/`)
- **Blocks catalog (`/blocks`)** — production-ready free MIT blocks and commercial Pro sections with live previews
- **WebGL Shaders (`/shaders`)** — 53 real-time presets across 25 GLSL engines with a live studio
- **Theme Customizer (`/customize`)** — interactive OKLCH palette, radius, typography, and presets (Planar, Medusa, Cobalt, Polar)
- **MCP Server (`/docs/mcp`)** — local CLI MCP (`planarui mcp`) and remote `/api/mcp` for AI coding assistants
- **Free-only dev mode** — toggle `NEXT_PUBLIC_DEV_MODE="true"` to disable login, hide pricing, and expose only free MIT blocks

## Stack

| Layer | Choice |
| --- | --- |
| App | Next.js 16 (Turbopack), React 19 |
| Vue | Vue 3, Vite 8, Reka UI |
| Style | Tailwind CSS 4, CVA, `cn()` |
| Primitives | Base UI (React), Reka UI (Vue) |
| Auth & Billing | Better Auth, Drizzle ORM (PostgreSQL), Polar.sh, React Email |
| Theme | `next-themes` |
| Type | TypeScript |

## Use Planar in your app

In a React 19 app (Next.js, Vite, React Router, Astro, TanStack Start), with Node 22.23.4+ or 24.22.1+:

```bash
npx @aloneday/planarui@latest init        # planar.json, cn(), globals.css, Tailwind CSS 4
npx @aloneday/planarui@latest add button  # copies components/ui/Button.tsx and its files
```

Then import `globals.css` in the root layout, load the fonts, and wrap the app in `<div className="root">`. The full walkthrough is at [`/docs/installation`](https://ui.elouanb.fr/docs/installation); per-stack guides are at [`/docs/frameworks`](https://ui.elouanb.fr/docs/frameworks).

### Vue 3

All 158 components also ship as Vue 3 single-file components on [Reka UI](https://reka-ui.com/), sharing the exact same tokens and classes:

```bash
npx @aloneday/planarui@latest init --framework vue
npx @aloneday/planarui@latest add button dialog
```

The Vue sources and playground live in [`vue/`](vue/) (`npm install --prefix vue`, then `npm run dev --prefix vue`). Setup and framework guides (Vite, Nuxt, Laravel + Inertia, Astro) are at [`/docs/vue`](https://ui.elouanb.fr/docs/vue).

### Blocks & MCP

```bash
npx @aloneday/planarui@latest add pro/feature-bento   # free MIT block (no login needed)
npx @aloneday/planarui@latest login                   # authenticate with a Pro license key
npx @aloneday/planarui@latest add pro/pricing-section # install a Pro block
npx @aloneday/planarui@latest mcp                     # start the local stdio MCP server
```

A file you edited is never overwritten unless you pass `--overwrite`. See the [CLI reference](https://ui.elouanb.fr/docs/installation#cli) and [MCP guide](https://ui.elouanb.fr/docs/mcp).

## Work on this repo

```bash
git clone https://github.com/AloneDay-91/Planar-UI.git
cd Planar-UI
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Docs live at `/docs`.

To run in **free-only / dev mode** (no database, no login, no pricing, free blocks only), set `NEXT_PUBLIC_DEV_MODE="true"` in `.env.local`. For full local auth/billing development with PostgreSQL and Mailpit, run `npm run db:up && npm run db:push`.

Node 22.23.4+ or 24.22.1+ is required (`engines` in `package.json`; `.nvmrc` pins 22.23.4).

```bash
npm run lint                    # ESLint
npm run typecheck               # tsc --noEmit
npm test                        # CLI & preset tests (node:test)
npm run registry                # rebuild cli/registry and public/r after editing UI components
npm run typecheck --prefix vue  # vue-tsc on the Vue components and playground
npm run build                   # production Next.js build
npm run studio                  # Remotion Studio (49s film, 36s launch cut, 15s cut)
npm run video:launch            # render the launch MP4s into public/video/
```

### Launch film

`npm run studio` opens the existing **49s** compositions (`PlanarShowcase`, `PlanarShowcaseDark`) plus:

| Composition | Picture | Length |
| --- | --- | --- |
| `PlanarLaunch` / `PlanarLaunchDark` | 1920×1080, light and dark | 36.4s (26 bars of the same 1.4s grid) |
| `PlanarShowcaseShort` | 1920×1080 | 15.0s |
| `PlanarShowcaseSquare` | 1080×1080 | 15.0s |

They reuse `public/video/planar-theme.mp3` (fade in 0.5s, fade out on the last bar). `npm run video:launch` writes `planar-launch.mp4`, `planar-launch-dark.mp4`, `planar-launch-short.mp4`, and `planar-launch-square.mp4` next to the original 49s files, which stay in place for the site. Codec is H.264, 30 fps, AAC, same as `npx remotion render <id> <file> --codec=h264`.

## Commits and releases

Commits follow [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): description`. A `commit-msg` hook (commitlint + husky, set up by `npm install`) checks each message, and CI checks every commit of a pull request.

| Commit | Example | Next version |
| --- | --- | --- |
| `fix:` / `perf:` | `fix(sidebar): smooth the collapse` | 1.5.0 → 1.5.1 |
| `feat:` | `feat(cli): add --overwrite` | 1.5.0 → 1.6.0 |
| `feat!:` or a `BREAKING CHANGE:` footer | `feat(cli)!: rename planar.json` | 1.5.0 → 2.0.0 |
| `docs`, `chore`, `refactor`, `style`, `test`, `build`, `ci` | `docs: rewrite installation` | no release |

Releases are handled by [release-please](https://github.com/googleapis/release-please-action) (`.github/workflows/release-please.yml`):

1. Merge `develop` into `main`. release-please opens or updates a **release PR** that bumps `package.json`, `cli/package.json` and `CHANGELOG.md`.
2. Merge the release PR when you want to ship. release-please tags `vX.Y.Z` and publishes the GitHub Release.
3. The release starts `cli.yml`, which publishes `@aloneday/planarui` at the same version.
4. Merge `main` back into `develop`, so the version bump is not lost.

`src/lib/changelog.ts` (the site changelog and update banner) stays hand-written: add the entry in the release PR before merging it.

## Documentation

| Page | What it is |
| --- | --- |
| `/docs` | Introduction & architecture |
| `/docs/installation` | React setup, CLI reference, troubleshooting |
| `/docs/vue` | Vue 3 setup on Reka UI |
| `/docs/frameworks` | Setup for Next.js, Vite, React Router, Astro, TanStack Start, Nuxt, Laravel |
| `/docs/components` | All 157 React / 158 Vue components with live previews and `add` commands |
| `/docs/extended` | Extended SaaS, forms, and data visualization components |
| `/blocks` | Free MIT and Pro production blocks catalog |
| `/shaders` | Real-time WebGL shaders gallery & studio |
| `/customize` | Interactive theme customizer & presets |
| `/docs/mcp` | Local & remote MCP server setup |
| `/docs/changelog` | Release notes |

## Changelog

Current version: **v1.5.0** — Planar UI rebrand, full Vue 3 component parity, `/blocks` catalog, Better Auth + Polar.sh billing, remote MCP server, legal/analytics compliance, and `NEXT_PUBLIC_DEV_MODE`.

See [`CHANGELOG.md`](CHANGELOG.md) and [`src/lib/changelog.ts`](src/lib/changelog.ts).

## License

- **Core library, React & Vue components, CLI, and free blocks**: [MIT](LICENSE) (this public repository).
- **Planar UI Pro blocks**: commercial license, hosted separately in the private `AloneDay-91/Planar-UI-Pro` repository and served at runtime via `PRO_REGISTRY_GITHUB_TOKEN` (never committed to this MIT repository).

## Source

[github.com/AloneDay-91/Planar-UI](https://github.com/AloneDay-91/Planar-UI) — clone it, copy what you need.
