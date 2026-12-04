---
title: How it works
description: TSRX as a Yuku dialect in Zig, compiled into a native addon for each platform and a WebAssembly module, with a tree that crosses into JavaScript in one buffer.
---

# How it works

`@tsrx/yuku` is TSRX written as a [Yuku dialect](https://yuku.fyi/parser/dialect/). [Yuku](https://yuku.fyi) is a JavaScript and TypeScript compiler toolchain in Zig: a parser, a semantic analyzer, a traverser, and a printer, with no dependencies. A dialect adds syntax to it. You write only the new syntax, in Zig, and Yuku parses, analyzes, walks, and prints the rest of the language, and your nodes with it. The TSRX dialect is [Arshad Yaseen](https://github.com/arshad-yaseen)'s [yuku-tsrx](https://github.com/arshad-yaseen/yuku-tsrx).

## Three Zig files

| File | Does |
| --- | --- |
| [`src/tsrx_core.zig`](https://github.com/tsrx-org/yuku/blob/main/src/tsrx_core.zig) | Reads TSRX, following the [TSRX specification](https://tsrx.dev/specification), and reports its errors with their `TSRXnnnn` codes |
| [`src/tsrx_css.zig`](https://github.com/tsrx-org/yuku/blob/main/src/tsrx_css.zig) | Reads the CSS of each `<style>` into rules, at-rules, declarations, and selectors |
| [`src/tsrx_print.zig`](https://github.com/tsrx-org/yuku/blob/main/src/tsrx_print.zig) | Prints TSRX's nodes back to source |

`tsrx_core.zig` declares the files it reads, `.tsrx` as TSX, and its node kinds, each with the `type` and fields it has in JavaScript. Then it answers at Yuku's positions in the grammar:

| Position | What TSRX reads there |
| --- | --- |
| `statement` | A code block, a directive, or an element at the start of a statement, which needs no `;` before a tag |
| `expression` | `@{ }`, `@if`, `@for`, `@switch`, `@try`, or a `<style>` as a value |
| `operator` | A tag at the start of a line, or after output, which starts an element |
| `function_body` | `@{ }` as the body of a function, method, or arrow function |
| `jsx_child` | Template text with its comments, directives, and `<style>`, and the raw body of `<script>` |
| `jsx_attribute` | `{name}`, short for `name={name}` |
| `jsx_element_name` | `<{tag}>`, a tag chosen at runtime |
| `module_specifier` | A submodule named by an identifier, as in `import { load } from server` |

At each one the dialect parses its syntax or declines, and Yuku's own grammar goes on. A JavaScript expression inside an `@if` is parsed by Yuku, and TSRX inside that expression is asked for again, so the two nest to any depth. The shapes also tell Yuku's analyzer what each node means: an `@for` opens a block scope, declares its item there, and is a loop.

## Compiled into Yuku

[`build.zig`](https://github.com/tsrx-org/yuku/blob/main/build.zig) compiles Yuku with the dialect inside its parser:

```zig
const yuku = b.dependency("yuku", .{
    .target = target,
    .optimize = optimize,
    .dialect = b.path("src/tsrx_core.zig"),
});

b.installArtifact(@import("yuku").addWasm(b, yuku, "yuku-tsrx"));
@import("yuku").addAddons(b, yuku);
```

`zig build` makes one WebAssembly module, `yuku-tsrx.wasm`, and a Node-API addon for each of macOS, Linux, and Windows on arm64 and x64, all cross-compiled from one machine. It also exposes the parser as a Zig module, `parser`, for Zig projects. Standard code parses exactly as in Yuku, and the dialect costs a standard file one check at each position.

The JavaScript is a thin layer over it, [`src/index.ts`](https://github.com/tsrx-org/yuku/blob/main/src/index.ts): `parse` and `print` are Yuku's, passed `core`, a Yuku `Core` built from the addons and the WebAssembly. The `#core` import picks the build for the runtime: in Node.js, Bun, and Deno, the addon for the platform, with the WebAssembly as the fallback; in Cloudflare Workers, which can't compile WebAssembly from bytes, the `.wasm` file imported as a module; and everywhere else, the WebAssembly inlined in the package.

## A tree in one buffer

Every node that crosses from Zig into JavaScript costs time, so Yuku keeps the crossing to one buffer. Its parser stores the tree flat, in arrays of fixed-size records, and the result crosses as one buffer, from the addon or the WebAssembly alike. A decoder generated from Yuku's Zig layouts turns it into ESTree objects when you first read `program`. Offsets are mapped from bytes to UTF-16 as it decodes, so a node's `start` indexes your string directly. The semantic model crosses the same way, as tables that `Scope`, `Binding`, and `Reference` read by index.

## Correct

The test suite is every `.tsrx` file of the [TSRX repository](https://github.com/tsrx-org/tsrx) and every case in the tests of `@tsrx/core`, synced at the release of the installed `@tsrx/core` by `bun run sync`: {{suiteFiles}} sources that must parse and {{suiteFailing}} that must fail, as the official parser parses them, except where it accepts what TypeScript rejects. Every source that parses is printed with `print`, parsed again, and must print the same code. `zig build test` checks the Zig module on its own.

## Fast

It parses the test suite {{suiteSpeedup}}x faster than `@tsrx/core`. [Benchmarks](/reference/benchmarks) has the numbers and how to run them.

## Work on it

Needs [Zig](https://ziglang.org) 0.17 and [Bun](https://bun.sh). `build.zig.zon` pins Yuku to the commit of the `yuku` version in `package.json`, and `zig build` fetches it.

```sh
bun install
bun run build      # zig build && tsdown
bun run typecheck
bun run test       # builds, then runs the Zig tests and the Bun tests
bun run sync       # syncs test/suite with the TSRX repository at the release of @tsrx/core
bun run bench
```

To work on Yuku and the dialect together, check Yuku out next to this repository and set `.yuku = .{ .path = "../yuku" }` in `build.zig.zon`. [Yuku's AGENTS.md](https://github.com/yuku-toolchain/yuku/blob/main/AGENTS.md) is the rulebook for changes.

## Credits

`@tsrx/yuku` is maintained by [Jack Shelton](https://github.com/thejackshelton), on [tsrx-org/yuku](https://github.com/tsrx-org/yuku). The TSRX dialect is [Arshad Yaseen](https://github.com/arshad-yaseen)'s [yuku-tsrx](https://github.com/arshad-yaseen/yuku-tsrx). He also wrote Yuku.
