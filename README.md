# @tsrx/yuku

A fast [TSRX](https://tsrx.dev) parser, analyzer, and printer, built on [Yuku](https://yuku.fyi). Maintained by [Jack Shelton](https://github.com/thejackshelton). The TSRX support is [yuku-tsrx](https://github.com/arshad-yaseen/yuku-tsrx), written by [Arshad Yaseen](https://github.com/arshad-yaseen), the author of Yuku.

```bash
npm install -E yuku@0.30.0 @tsrx/yuku
```

[Documentation](https://yuku.tsrx.dev) · [Playground](https://yuku.tsrx.dev/playground)

## Use it with `yuku`

`@tsrx/yuku` is only the TSRX build of [Yuku](https://yuku.fyi). Install [`yuku`](https://www.npmjs.com/package/yuku) alongside it and import everything else from `yuku` directly. If your project has no `.tsrx` files, use `yuku` alone.

Install exactly this version of `yuku`, the one `@tsrx/yuku` is built from, and update the two together. With another version, your project can end up with two copies of Yuku: `walk` skips what is inside TSRX's nodes, `print` rejects the other copy's files, and a `Project` can read a file wrongly.

This is all of `@tsrx/yuku`:

| Export | What it is | When you need it |
| --- | --- | --- |
| `parse` | Parses TSRX into a Yuku `SourceFile` | Reading a `.tsrx` file |
| `print` | Prints a TSRX file, or any node in one, back to source | Writing TSRX back out |
| `core` | The TSRX build of Yuku, a Yuku `Core` | Passing to Yuku APIs that take one, such as `new Project({ core })` |
| TSRX and CSS node types | `JSXCodeBlock`, `JSXForExpression`, `JSXStyleElement`, `CSSRule`, and the rest | Typing code that reads TSRX nodes |
| `@tsrx/yuku/wasm` | Advanced. The TSRX WebAssembly as a base64 string | Rarely: building your own `Core` from `yuku`. See [Advanced](#advanced-your-own-core) |
| `@tsrx/yuku/yuku-tsrx.wasm` | Advanced. The WebAssembly file | Rarely: serving the binary yourself |

Everything else comes from `yuku`:

| From `yuku` | Docs |
| --- | --- |
| `Project`, to analyze many files and follow imports between them | [Projects](https://yuku.fyi/javascript/semantic/#projects) |
| `walk`, to visit and edit nodes | [Walk and build](https://yuku.fyi/javascript/walk/) |
| `b`, to build nodes | [Build](https://yuku.fyi/javascript/walk/#build) |
| `BindingFlags`, to test a binding's kind | [Bindings](https://yuku.fyi/javascript/semantic/#bindings) |
| `Core`, to run a build of Yuku | [From JavaScript](https://yuku.fyi/parser/dialect/#from-javascript) |
| The types `SourceFile`, `Binding`, `Reference`, `Scope` | [Semantic analysis](https://yuku.fyi/javascript/semantic/) |
| The types `ParseOptions` and `PrintOptions` | [Parse options](https://yuku.fyi/javascript/parse/#options) and [Print](https://yuku.fyi/javascript/print/) |

## Why

**Fast.** 16.4x faster than the official parser, `@tsrx/core`, on the TSRX test suite. See [Benchmark](#benchmark).

**ESTree.** The tree is ESTree, with TSRX's node types as `@tsrx/core` names them, a CSS tree for every `<style>`, and errors with the `TSRXnnnn` codes `@tsrx/core` reports.

**Correct.** Every TSRX source of the TSRX repository and of `@tsrx/core`'s tests parses, or fails, as `@tsrx/core` 0.13.0 parses it, except where it accepts what TypeScript rejects.

**Anywhere.** A native addon in Node.js 16.4 or newer, Bun, and Deno on macOS, Linux, and Windows, and WebAssembly in Workers, browsers, and everywhere else.

## Usage

```ts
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

`parse` returns a Yuku [`SourceFile`](https://yuku.fyi/javascript/parse/): an ESTree program with TSRX's own nodes, every comment, and every diagnostic. It never throws: errors are in `diagnostics`, with the `TSRXnnnn` code `@tsrx/core` reports. With `analyze: true` the file also has its scopes, bindings, references, imports, and exports. It takes Yuku's options except `lang` and `core`, and `preserveParens` defaults to `false`, as in `@tsrx/core`.

`print` prints a file, or any node in one, back to TSRX, with Yuku's print options. It keeps TypeScript as written.

`core` is the TSRX build of Yuku, for Yuku APIs that take one. A `Project` links the imports and exports of many files:

```ts
import { core } from "@tsrx/yuku";
import { Project } from "yuku";

const project = new Project({ core });
project.set("/src/Button.tsrx", `export function Button({ label }) @{ <button>{label}</button> }`);
const app = project.set("/src/App.tsrx", `import { Button } from "./Button.tsrx";\nexport function App() @{ <Button label="Save" /> }`);

app.rootScope.find("Button")?.definition()?.file.path; // "/src/Button.tsrx"
```

## Built on Yuku

[Yuku](https://github.com/yuku-toolchain/yuku) is a JavaScript and TypeScript compiler toolchain written in Zig, documented at [yuku.fyi](https://yuku.fyi). TSRX is a Yuku dialect: [`src/tsrx_core.zig`](src/tsrx_core.zig) reads TSRX's syntax, [`src/tsrx_css.zig`](src/tsrx_css.zig) the CSS of each `<style>`, and [`src/tsrx_print.zig`](src/tsrx_print.zig) prints both back. Yuku parses, analyzes, and prints the JavaScript and TypeScript around them. [How it works](https://yuku.tsrx.dev/architecture/how-it-works) has the details.

## Zig

The same parser is a Zig module:

```bash
zig fetch --save git+https://github.com/tsrx-org/yuku.git
```

```zig
// build.zig
const tsrx = b.dependency("yuku_tsrx", .{ .target = target, .optimize = optimize });
my_module.addImport("parser", tsrx.module("parser"));
```

```zig
var tree = try parser.parse(allocator, source, .{ .lang = .tsx, .dialect = true });
defer tree.deinit();
```

## Advanced: your own core

Most projects never need this. `parse`, `print`, and `core` load the TSRX parser on their own: the native addon in Node.js, Bun, and Deno, with the WebAssembly as the fallback, the WebAssembly embedded in the package in browsers, and the `.wasm` file in Workers and edge runtimes. Nothing needs importing to parse or print.

Two extra exports, which this package adds over yuku-tsrx, are for building your own `Core` from `yuku` or serving the binary yourself. `@tsrx/yuku/wasm` is the TSRX WebAssembly as a base64 string, the same copy of the bytes `core` uses, and `@tsrx/yuku/yuku-tsrx.wasm` is the file. For example, a browser bundle that also imports `yuku` can give yuku's own default core the TSRX binary, so it ships one parser binary instead of two.

```ts
import wasm from "@tsrx/yuku/wasm";
import { Core, parse } from "yuku";

const core = new Core({ wasm });
parse("export const A = () => @{ <p /> }", { path: "A.tsrx", core });
```

## Benchmark

Parsing the 2,506 TSRX sources of the [test suite](test/suite) that parse, against the official parser, `@tsrx/core`, both building an ESTree AST.

![Time per file to parse with @tsrx/yuku and @tsrx/core](bench/chart.svg)

Median time per file over 3 runs, each in a fresh Node.js 24 process on an Apple M5 Pro, with the native addon. Run it with `bun run bench`.

## Development

Needs [Zig](https://ziglang.org) 0.17 and [Bun](https://bun.sh). `build.zig.zon` pins [Yuku](https://github.com/yuku-toolchain/yuku) to the commit of the `yuku` version in `package.json`, and `zig build` fetches it. To work on both, check Yuku out next to this repository and set `.yuku = .{ .path = "../yuku" }` in `build.zig.zon`.

```bash
bun install
bun run build      # zig build && tsdown: the WebAssembly and a native addon for each platform
bun run typecheck
bun run test       # builds, then runs the Zig tests and the Bun tests
bun run sync       # syncs test/suite with the TSRX repository at the release of @tsrx/core
```

The test suite is every `.tsrx` file of the [TSRX repository](https://github.com/tsrx-org/tsrx) and every case in the tests of `@tsrx/core`, each expected to parse, or fail, as the official parser parses it, except where it accepts what TypeScript rejects. Every source that parses is printed, parsed again, and must print the same code.

## Thanks

The TSRX dialect is [Arshad Yaseen](https://github.com/arshad-yaseen)'s [yuku-tsrx](https://github.com/arshad-yaseen/yuku-tsrx). He also wrote Yuku. Thank you.

## License

MIT
