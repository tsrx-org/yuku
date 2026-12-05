---
title: Print
description: Print a TSRX file, or any node, back to source, with formatting, minification, and source maps.
---

# Print

`print` prints a file, or any node in one, back to TSRX. It is [Yuku's printer](https://yuku.fyi/javascript/print/) with TSRX's nodes added, so an edited tree prints as TSRX again.

```js
import { parse, print } from "@tsrx/yuku";

const source = `export function Greeting({ name }: { name: string }) @{
  <p>Hello, {name}</p>
}`;

const file = parse(source, { path: "Greeting.tsrx" });

print(file).code;
// export function Greeting({ name }: {
//   name: string;
// }) @{
//   <p>Hello, {name}</p>
// }

print(file, { minify: true }).code;
// export function Greeting({name}:{name:string})@{<p>Hello, {name}</p>}
```

It returns `{ code, diagnostics, map }`. TypeScript prints as written: `print` does not remove types. The test suite prints every source that parses, parses the output again, and checks that it prints the same code.

## Options

| Option | Default | Description |
| --- | --- | --- |
| `minify` | `false` | Rewrite syntax to shorter forms, and default to the compact format, the shortest quotes, and `"some"` comments. |
| `format` | `"pretty"` | `"pretty"` or `"compact"`. `"compact"` when minifying. |
| `indent` | `2` | Spaces per level in the pretty format, from 0 to 255. |
| `quotes` | `"preserve"` | `"preserve"`, `"double"`, `"single"`, or `"shortest"`. `"shortest"` when minifying. |
| `comments` | `"all"` | Which comments to print: `"all"`, `"some"`, which keeps legal headers, JSDoc, and annotations, `"none"`, `"line"`, or `"block"`. `"some"` when minifying. |
| `sourceMap` | `false` | `true`, or `{ file, sourceRoot, sourcesContent }`, to also return a source map in `map`. It needs the file, not a node. |

These are [Yuku's print options](https://yuku.fyi/javascript/print/), without `core`, which `@tsrx/yuku` passes for you.

## Edit and print

Nodes are plain objects. Change one and print it, or print any node on its own.

```js
const fn = file.program.body[0].declaration;
fn.id.name = "Hello";

print(fn).code; // function Hello({ name }: { ...
```

Comments print from each node's `comments`, so parse with `attachComments: true` to keep them with their nodes as you move them.

## Source maps

```js
const { code, map } = print(file, { sourceMap: { file: "Greeting.js" } });
```

`map` is a version 3 source map, with `sources`, `mappings`, and `names`. Its source is the file's `path`, here `Greeting.tsrx`.
