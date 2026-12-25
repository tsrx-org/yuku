---
title: API
description: Every export of @tsrx/yuku, with its signature and the TSRX and CSS node types.
---

# API

`@tsrx/yuku` is only the TSRX build of [Yuku](https://yuku.fyi). Install `yuku` alongside it, and import everything else from `yuku` directly. If your project has no `.tsrx` files, use `yuku` alone.

<!-- pm-install -->
```sh
npm install -E yuku@{{yuku}} @tsrx/yuku
```

Install exactly this version of `yuku`, the one `@tsrx/yuku` is built from, and update the two together. With another version, your project can end up with two copies of Yuku: `walk` skips what is inside TSRX's nodes, `print` rejects the other copy's files, and a `Project` can read a file wrongly.

## @tsrx/yuku

This is all of it:

| Export | What it is | When you need it |
| --- | --- | --- |
| `parse` | Parses TSRX into a Yuku `SourceFile` | Reading a `.tsrx` file |
| `print` | Prints a TSRX file, or any node in one, back to source | Writing TSRX back out |
| `core` | The TSRX build of Yuku, a Yuku `Core` | Passing to Yuku APIs that take one, such as `new Project({ core })` |
| TSRX and CSS node types | `JSXCodeBlock`, `JSXForExpression`, `JSXStyleElement`, `CSSRule`, and the rest | Typing code that reads TSRX nodes |
| `@tsrx/yuku/wasm` | Advanced. The TSRX WebAssembly as a base64 string | Rarely: building your own `Core` from `yuku`. See [Advanced: your own core](#advanced-your-own-core) |
| `@tsrx/yuku/yuku-tsrx.wasm` | Advanced. The WebAssembly file | Rarely: serving the binary yourself |

```ts
import { core, parse, print } from "@tsrx/yuku";
```

| Export | Signature |
| --- | --- |
| `parse` | `parse(source: string \| Uint8Array, options?: Omit<ParseOptions, "lang" \| "core">): SourceFile` |
| `print` | `print(target: SourceFile \| Node, options?: Omit<PrintOptions, "core">): PrintResult` |
| `core` | `Core` |

`parse` defaults `preserveParens` to `false`. The guides cover each: [Parse](/guide/parse), [Analyze](/guide/analyze), and [Print](/guide/print).

## From yuku

| From `yuku` | Docs |
| --- | --- |
| `Project`, to analyze many files and follow imports between them | [Projects](https://yuku.fyi/javascript/semantic/#projects) |
| `walk`, to visit and edit nodes | [Walk and build](https://yuku.fyi/javascript/walk/) |
| `b`, to build nodes | [Build](https://yuku.fyi/javascript/walk/#build) |
| `BindingFlags`, to test a binding's kind | [Bindings](https://yuku.fyi/javascript/semantic/#bindings) |
| `Core`, to run a build of Yuku | [From JavaScript](https://yuku.fyi/parser/dialect/#from-javascript) |
| The types `SourceFile`, `Binding`, `Reference`, `Scope` | [Semantic analysis](https://yuku.fyi/javascript/semantic/) |
| The types `ParseOptions` and `PrintOptions` | [Parse options](https://yuku.fyi/javascript/parse/#options) and [Print](https://yuku.fyi/javascript/print/) |

`Node` and `PrintResult` are Yuku's types too.

## Types

`@tsrx/yuku` exports the types of TSRX's nodes and of the CSS nodes in a `<style>`. It adds them to Yuku's `DialectNodes`, so Yuku's `Node`, `node.type` checks, and `walk` visitors know them. Import Yuku's own types, such as `SourceFile`, `Binding`, and `Scope`, from `yuku`.

<!-- block:tsrx-types -->

These are read from [`src/ast.ts`](https://github.com/tsrx-org/yuku/blob/main/src/ast.ts). The `statementType` of each directive names the standard statement it reads like.

## Advanced: your own core

Most projects never need this. `parse`, `print`, and `core` load the TSRX parser on their own: the native addon in Node.js, Bun, and Deno, with the WebAssembly as the fallback, the WebAssembly embedded in the package in browsers, and the `.wasm` file in Workers and edge runtimes. Nothing needs importing to parse or print.

Two extra exports, which this package adds over yuku-tsrx, are for building your own `Core` from `yuku` or serving the binary yourself. `@tsrx/yuku/wasm` is the TSRX WebAssembly as a base64 string, the same copy of the bytes `core` uses, and `@tsrx/yuku/yuku-tsrx.wasm` is the file. For example, a browser bundle that also imports `yuku` can give yuku's own default core the TSRX binary, so it ships one parser binary instead of two.

```ts
import wasm from "@tsrx/yuku/wasm";
import { Core, parse } from "yuku";

const core = new Core({ wasm });
parse("export const A = () => @{ <p /> }", { path: "A.tsrx", core });
```
