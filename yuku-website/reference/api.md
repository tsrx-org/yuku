---
title: API
description: Every export of @tsrx/yuku, with its signature and the TSRX and CSS node types.
---

# API

```ts
import { core, parse, print } from "@tsrx/yuku";
```

| Export | Signature |
| --- | --- |
| `parse` | `parse(source: string \| Uint8Array, options?: Omit<ParseOptions, "lang" \| "core">): SourceFile` |
| `print` | `print(target: SourceFile \| Node, options?: Omit<PrintOptions, "core">): PrintResult` |
| `core` | `Core`, the TSRX build of Yuku, for Yuku APIs that take one, such as `new Project({ core })` |

Two more entry points carry the WebAssembly:

| Import | Is |
| --- | --- |
| `@tsrx/yuku/wasm` | Its default export is the TSRX WebAssembly as base64, the same bytes `core` runs, for `new Core({ wasm })` from `yuku`. A bundler that imports it with `@tsrx/yuku` keeps one copy |
| `@tsrx/yuku/yuku-tsrx.wasm` | The WebAssembly file itself, to serve or load as an asset |

`ParseOptions`, `PrintOptions`, `SourceFile`, `PrintResult`, `Node`, `Core`, and `Project` are Yuku's, from the `yuku` package. `parse` defaults `preserveParens` to `false`. The guides cover each: [Parse](/guide/parse), [Analyze](/guide/analyze), and [Print](/guide/print).

## Types

`@tsrx/yuku` exports the types of TSRX's nodes and of the CSS nodes in a `<style>`. It adds them to Yuku's `DialectNodes`, so Yuku's `Node`, `node.type` checks, and `walk` visitors know them. Import Yuku's own types, such as `SourceFile`, `Binding`, and `Scope`, from `yuku`.

<!-- block:tsrx-types -->

These are read from [`src/ast.ts`](https://github.com/tsrx-org/yuku/blob/main/src/ast.ts). The `statementType` of each directive names the standard statement it reads like.
