# planarui

Copy [Planar UI](https://ui.elouanb.fr/) components into your project. The CLI writes the source. It does not install a component package.

## Use

```bash
npx @aloneday/planarui@latest init
npx @aloneday/planarui@latest add button
npx @aloneday/planarui@latest add button card dialog
npx @aloneday/planarui@latest add all
npx @aloneday/planarui@latest add pro/feature-bento
npx @aloneday/planarui@latest rm button
npx @aloneday/planarui@latest list
npx @aloneday/planarui@latest login
npx @aloneday/planarui@latest logout
npx @aloneday/planarui@latest mcp
```

`init` writes `planar.json`, `cn()`, and `globals.css` (in Vue: the stylesheet `main.ts` already imports, `src/assets/main.css` or `src/style.css`). `add` copies the component, the local files it needs, installs the npm packages, and writes that stylesheet when the project does not already have the Planar tokens. An existing file that differs from the registry is skipped, so your edits stay. `rm` deletes that component. Shared files stay while something else still imports them.

Both commands also install `tailwindcss`, `@tailwindcss/postcss`, and `tw-animate-css`, and add `postcss.config.mjs` when the project has no PostCSS config. If `globals.css` exists without the Planar tokens, it is replaced and the previous file is kept as `globals.css.bak`.

## Options

```bash
planarui init
planarui add <component>...
planarui add all
planarui rm <component>...
planarui list
```

| Flag | |
| --- | --- |
| `--cwd <dir>` | Project directory. Default: the current directory. |
| `--force` | Remove a component even when others still import it. |
| `--overwrite` | Replace component files you changed. Without it, `add` and `init` skip them. |
| `--dry-run` | Print the files and packages without writing. |
| `--framework <react\|vue>` | Copy the React or the Vue (Reka UI) components. Default: `planar.json`, else `vue` when `package.json` depends on `vue` and not `react`, else `react`. |

In Vue each component is a folder (`components/ui/dialog/Dialog.vue`, `…/index.ts`), imported as `@/components/ui/dialog`.

Node.js 22.23.4+ or 24.22.1+.

A GitHub release of Planar UI publishes this package at the same version via npm Trusted Publisher (OIDC).
