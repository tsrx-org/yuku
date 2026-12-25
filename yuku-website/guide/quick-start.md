---
title: Quick start
description: Install yuku and @tsrx/yuku, parse a component, find a binding, and print it back.
---

# Quick start

`@tsrx/yuku` is a fast [TSRX](https://tsrx.dev) parser, analyzer, and printer, built on [Yuku](https://yuku.fyi).

## Install

<!-- pm-install -->
```sh
npm install -E yuku@{{yuku}} @tsrx/yuku
```

Install `yuku` alongside `@tsrx/yuku`. `@tsrx/yuku` is only the TSRX build of Yuku: `parse`, `print`, and `core`. Everything else, such as `Project`, `walk`, `b`, `BindingFlags`, and the types, comes from `yuku`, so import it from there. If your project has no `.tsrx` files, use `yuku` alone. [API](/reference/api) lists both.

Install exactly this version of `yuku`, the one `@tsrx/yuku` is built from, and update the two together. With another version, your project can end up with two copies of Yuku: `walk` skips what is inside TSRX's nodes, `print` rejects the other copy's files, and a `Project` can read a file wrongly.

It runs a native addon in Node.js 16.4 or newer, Bun, and Deno on macOS, Linux, and Windows, and WebAssembly in Workers, browsers, and everywhere else. The addons and the WebAssembly are all in the package, so there is nothing to compile. See [Runtimes](/reference/runtimes).

## Parse, analyze, print

```js
import { parse, print } from "@tsrx/yuku";

const source = `export const List = ({ items }) => @{
  @for (const item of items; key item.id) {
    <li>{item.name}</li>
  } @empty {
    <p>Nothing yet</p>
  }
}`;

const file = parse(source, { analyze: true });

file.program;
file.diagnostics;
file.rootScope.find("List");

print(file).code;
```

- `parse` returns a file: an ESTree program, with TSRX's node types as [`@tsrx/core`](https://www.npmjs.com/package/@tsrx/core) names them, and every diagnostic. It never throws: errors are in `diagnostics`, each with the `TSRXnnnn` code `@tsrx/core` reports.
- `analyze: true` also builds Yuku's semantic model: scopes, bindings, references, imports, and exports.
- `print` prints the file, or any node in it, back to TSRX.

The arrow above renders a `JSXCodeBlock` whose output is a `JSXForExpression`. Paste it into the [playground](/playground) to see the whole tree.

## Where next

| To | Read |
| --- | --- |
| Read a file and walk its tree | [Parse](/guide/parse) |
| Resolve names, in one file or across files | [Analyze](/guide/analyze) |
| Print a changed tree, or emit a source map | [Print](/guide/print) |
| Show errors with their codes | [Diagnostics](/guide/diagnostics) |
| See why it's fast | [How it works](/architecture/how-it-works) |
