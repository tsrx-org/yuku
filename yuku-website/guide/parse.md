---
title: Parse
description: Parse TSRX into an ESTree program, with its options, its TSRX and CSS nodes, and how to walk it.
---

# Parse

```js
import { parse } from "@tsrx/yuku";

const file = parse(source, { path: "App.tsrx" });

file.program;      // the ESTree program
file.comments;     // every comment, in source order
file.diagnostics;  // every error and warning
```

`parse` takes the source and returns a Yuku [`SourceFile`](https://yuku.fyi/javascript/parse/). It never throws on bad input: it recovers, and returns a tree of everything it could read. Nodes have `start` and `end`, UTF-16 offsets into `source`, and no `loc`. `file.locate(offset)` turns an offset into a line and column.

## Options

| Option | Default | Description |
| --- | --- | --- |
| `path` | none | Names the file in diagnostics. A path ending in `.tsrx`, or no path, reads TSRX. Any other path parses standard JavaScript or TypeScript, by its extension. |
| `analyze` | `false` | Also build the semantic model. See [Analyze](/guide/analyze). |
| `sourceType` | `"module"` | `"module"`, `"script"`, or `"commonjs"`, which allows a top-level `return`. |
| `preserveParens` | `false` | Keep `ParenthesizedExpression` nodes. `false`, as in `@tsrx/core`, so `(a)` reads as `a`. |
| `semanticErrors` | `false` | Also report the early errors that need scopes, such as a redeclared `let`. |
| `attachComments` | `false` | Also give each comment to the node it belongs to, in `node.comments`. |
| `tokens` | `false` | Keep every token, in `file.tokens`. |

These are [Yuku's options](https://yuku.fyi/javascript/parse/), without `lang` and `core`: `@tsrx/yuku` passes its TSRX build of Yuku for you, and a `.tsrx` file is TSX with TSRX in it.

## The tree

The tree is ESTree, and TypeScript-ESTree for types, with TSRX's own node types, as `@tsrx/core` names them.

| TSRX | Node |
| --- | --- |
| `@{ statements output }` | `JSXCodeBlock`, with `body` and the one node it renders in `render` |
| `@if (test) { } @else { }` | `JSXIfExpression`. An `@else if` is an `IfStatement` in its `alternate` |
| `@for (const x of xs; index i; key k) { } @empty { }` | `JSXForExpression`, with `left`, `right`, `index`, `key`, `body`, and `empty` |
| `@switch (value) { @case a: { } @default: { } }` | `JSXSwitchExpression`, whose `cases` are standard `SwitchCase` nodes |
| `@try { } @pending { } @catch (error, reset) { }` | `JSXTryExpression`, with `block`, `pending`, and a `handler` with a `resetParam` |
| `<style>` | `JSXStyleElement`, whose `children` are one `StyleSheet`, the CSS tree |
| `<script>` | A plain `JSXElement`, its body kept as written in one `JSXText` |
| `<{tag}>` | A `JSXElement` whose name is a `JSXExpressionContainer` |

Everything else is the JavaScript, TypeScript, and JSX that Yuku parses. The types are exported: `import type { JSXForExpression } from "@tsrx/yuku"`.

```tsrx
export function List({ items }) @{
  <ul>
    @for (const item of items; index i; key item.id) {
      <li>{i + 1}. {item.name}</li>
    } @empty {
      <li>No items</li>
    }
  </ul>
}
```

The function's body is a `JSXCodeBlock` that renders the `<ul>`, and the loop is a `JSXForExpression` among its children, with `index` and `key` set.

## CSS in `<style>`

The CSS of a `<style>` is parsed in the same pass, into the nodes `@tsrx/core` builds. A `StyleSheet` keeps the CSS as written in `source`, and holds its rules and at-rules in `children`.

| CSS | Node |
| --- | --- |
| `.card { padding: 1rem }` | `Rule`, with its selectors in `prelude`, a `SelectorList`, and its `block` |
| `@media (width > 40rem) { }` | `Atrule`, with `name`, its `prelude` as text, and a `block` or `null` |
| `padding: 1rem` | `Declaration`, with `property` and `value` as text |
| `.card:hover > h2` | A `ComplexSelector` of `RelativeSelector`s, each with a `combinator` and its simple selectors: `TypeSelector`, `IdSelector`, `ClassSelector`, `PseudoClassSelector`, `PseudoElementSelector`, `AttributeSelector`, `NestingSelector`, `Nth`, and `Percentage` |

`print` prints a `<style>` from its `source`, so the CSS comes back as it was written.

## Walk the tree

`walk` from [`yuku`](https://yuku.fyi/javascript/walk/) visits TSRX and CSS nodes by their fields, like any other, and its visitors can name their types. `yuku` is a dependency of `@tsrx/yuku`; add the same version to your own to import it.

```js
import { parse } from "@tsrx/yuku";
import { walk } from "yuku";

const { program } = parse(source, { path: "List.tsrx" });

walk(program, {
  JSXForExpression(node) {
    console.log(node.key?.type); // "MemberExpression"
  },
  ClassSelector(node) {
    console.log(node.name); // "card"
  },
});
```

`yuku` also builds and edits nodes. See [Walk and build](https://yuku.fyi/javascript/walk/) on yuku.fyi.

## Comments and tokens

`file.comments` lists every comment as `{ type, value, start, end }`, where `type` is `"Line"` or `"Block"`. With `attachComments: true` each comment is also in the `comments` of its node, which [`print`](/guide/print) prints. With `tokens: true`, `file.tokens` is a `TokenList`, as [Yuku's docs](https://yuku.fyi/javascript/parse/) describe.
