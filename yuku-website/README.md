# yuku.tsrx.dev

The site for `@tsrx/yuku`: Markdown pages, a static-site generator, and a playground that runs the package in the browser. It needs Node.js 24 and Bun, and the package built at the repository root.

```sh
bun install && bun run build   # at the repository root, once
cd yuku-website
bun install
node build.mjs     # writes dist/
node serve.mjs     # serves dist/ at http://127.0.0.1:4519/
node verify.mjs    # opens every page in Chrome and runs the editor and the playground
```

| To change | Edit |
| --- | --- |
| A page | `guide/`, `reference/`, or `architecture/`, and its entry in `site.config.mjs` |
| Navigation, the home page text, redirects | `site.config.mjs`, and `vercel.json` for redirects, which the build checks against it |
| The home editor and the playground examples | `demo-sources.mjs` |
| Layout and generated parts of pages | `build.mjs` |
| Styles and the browser code | `assets/` |

The site links the `@tsrx/yuku` of this repository (`link:..` in its `package.json`), so its pages, demos, and playground run the code they document.

The build fails rather than publish something untrue: every `tsrx` fence must parse, or report the code its `error=TSRXnnnn` flag names, unless marked `no-playground`; every demo source must parse as `demo-sources.mjs` says; the benchmark numbers are read from `../bench/chart.svg`; and the native addons it counts must be in `../dist/native`. `{{name}}` in a page is one of those numbers. `include: ../docs/x.md` in a page's front matter publishes a document of the repository as that page.

Vercel deploys this folder to yuku.tsrx.dev, with `vercel.json` for the install and build commands, headers, and redirects.
