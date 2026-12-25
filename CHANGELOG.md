# Changelog

## 0.10.0

`yuku` is now an exact dependency, `0.30.0`, the version the addon is built from. It was `^0.30.0`. Yuku's JavaScript reads the addon's memory by position, so a version with another layout reads trees wrongly, with no error. What `parse` and `print` return is unchanged.

### Upgrading

If `yuku` is in your own dependencies, set it to the same exact version:

```sh
npm install -E yuku@0.30.0 @tsrx/yuku@0.10.0
```

With any other version, such as 0.30.2 or 0.31.0, your project gets two copies of `yuku`. `walk` then skips what is inside TSRX's nodes, with no error, and `print` from `yuku` throws on a file from `@tsrx/yuku`.

If you install only `@tsrx/yuku`, there is nothing to change.

## 0.9.0

`@tsrx/yuku` is now built from [Arshad Yaseen](https://github.com/arshad-yaseen)'s [yuku-tsrx](https://github.com/arshad-yaseen/yuku-tsrx), on Yuku 0.30. The 0.8.0 implementation is gone.

### Breaking changes

- `analyze`, `Analyzer`, `generate`, and `BindingFlags` are no longer exported. The package exports `parse`, `print`, and `core`, and the TSRX node types.
- `parse` returns a Yuku `SourceFile` instead of `{ program, comments, diagnostics }`. Read `file.program`, `file.comments`, and `file.diagnostics` from it as before.
- `analyze(source, options)` is now `parse(source, { ...options, analyze: true })`. The file holds `scopes`, `rootScope`, `bindings`, `references`, `imports`, `exports`, `bindingOf`, `referenceOf`, `scopeOf`, `parentOf`, and the rest of Yuku 0.30's semantic model. Reading them from a file parsed without `analyze: true` throws.
- `new Analyzer()` is now `new Project({ core })`, with `Project` from `yuku` and `core` from `@tsrx/yuku`. `setFile` is `set`, `deleteFile` is `delete`, and `definition()` returns `{ file, binding }`. The default resolver does not add `.tsrx` to a specifier; write the extension, or pass `resolve`.
- `generate(node, options)` is now `print(fileOrNode, options)`, returning `{ code, diagnostics, map }`. It keeps TypeScript as written: the `strip` option is gone, as in Yuku 0.30 ([yuku#327](https://github.com/yuku-toolchain/yuku/issues/327)). A source map needs the file, so pass the `SourceFile`, not its program. `sourceMap` is `true` or `{ file, sourceRoot, sourcesContent }`.
- `BindingFlags`, `walk`, `b`, and the node and semantic types come from `yuku` itself, which is now `^0.30.0`. Add it to your own dependencies to import them.
- A `<style>` holds a parsed CSS tree: its `children` are one `StyleSheet` node with the CSS as written in `source`, and its rules, at-rules, declarations, and selectors as `@tsrx/core` names them. It was one `JSXText`.
- The tree and the errors follow `@tsrx/core` 0.13.0, which reports more `TSRXnnnn` codes and some spans differently than 0.5.5.

### Also

- A native addon for macOS, Linux, and Windows on arm64 and x64 runs in Node.js, Bun, and Deno, and the WebAssembly runs everywhere else, including Workers through the `workerd` and `edge-light` conditions.
- The parser is also a Zig module, `parser`, for Zig projects.
- `@tsrx/yuku/wasm` default-exports the TSRX WebAssembly as base64, the same copy of the bytes `core` uses.
- `@tsrx/yuku/yuku-tsrx.wasm` is the WebAssembly file itself.
- 16.4x faster than `@tsrx/core` 0.13.0 on its test suite.

## 0.8.0

TSRX as a [Yuku dialect](https://yuku.fyi/parser/dialect/): one Zig file compiled into Yuku's WebAssembly.

- `parse`, `analyze`, `Analyzer` and `generate`. `parse` returns `{ program, comments, diagnostics }` and never throws.
- Every TSRX source of the TSRX repository and of `@tsrx/core`'s tests parses, or fails, as `@tsrx/core` 0.5.5 parses it, and the tree has `@tsrx/core`'s node types: `@else if` is an `IfStatement`, `<script>` is a plain `JSXElement`, `<style>` keeps its CSS as one `JSXText`, `preserveParens` defaults to `false`, and a code block renders a single node, after its code (`TSRX2011`, `TSRX2012`).
- One WebAssembly package for every platform, with no native addons: Node.js 16.4 or newer, Bun, Deno, Workers, and browsers.
- 4.8x faster than `@tsrx/core` on the pages of tsrx.dev, and 9.2x on its test suite.
