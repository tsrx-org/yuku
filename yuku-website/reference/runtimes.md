---
title: Runtimes
description: A native addon in Node.js 16.4 or newer, Bun, and Deno, and WebAssembly in Workers, browsers, and everywhere else.
---

# Runtimes

`@tsrx/yuku` carries the parser twice: as a Node-API addon for each of six platforms, and as one WebAssembly module. There are no install scripts and nothing to compile. Node.js, Bun, and Deno load the addon for their platform, and fall back to the WebAssembly if none loads. The package picks the right one by itself, so nothing needs importing or configuring.

| Runtime | |
| --- | --- |
| [Node.js](https://nodejs.org) | 16.4 or newer. CI parses a source on 16.4.0 |
| [Bun](https://bun.sh "brand:bun") | As installed from npm |
| [Deno](https://deno.com "brand:deno") | `import { parse } from "npm:@tsrx/yuku"` |
| Cloudflare Workers | The `workerd` and `edge-light` export conditions import the `.wasm` file, since workerd can't compile WebAssembly from bytes |
| Browsers | Through a bundler, which takes the WebAssembly inlined in the package |

The addons are for macOS, Linux, and Windows, each on arm64 and x64. The package is an ES module. Outside Workers, the WebAssembly's bytes are inlined in its JavaScript, so it loads without reading a file or making a request.

## In the browser

Bundle it like any ES module. The [playground](/playground) on this site runs `@tsrx/yuku` in your tab, with its `.wasm` served as a file next to the bundle instead of inlined.
