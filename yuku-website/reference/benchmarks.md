---
title: Benchmarks
description: Parse times against @tsrx/core, on the TSRX test suite.
---

# Benchmarks

`@tsrx/yuku` against the official parser, [`@tsrx/core`](https://www.npmjs.com/package/@tsrx/core) 0.13.0, both building an ESTree AST. The numbers on this page are read from [`bench/chart.svg`](https://github.com/tsrx-org/yuku/blob/main/bench/chart.svg) when the site is built.

## The test suite

Parsing the {{suiteFiles}} TSRX sources of the [test suite](https://github.com/tsrx-org/yuku/tree/main/test/suite) that parse.

<!-- block:suite-chart -->

{{suiteYuku}} a file against {{suiteCore}}: {{suiteSpeedup}}x faster. Median time per file over 3 runs, each in a fresh Node.js 24 process on an Apple M5 Pro, with the native addon.

## Run them

```sh
git clone https://github.com/tsrx-org/yuku
cd yuku
bun install
bun run build
bun run bench
```

It needs Zig 0.17, Bun, and Node.js 24, as [Work on it](/architecture/how-it-works#work-on-it) describes. `bun run bench` times each parser over every source of `test/suite/pass` with [tinybench](https://github.com/tinylibs/tinybench), each run in a fresh Node.js process, and writes `bench/chart.svg` with the median. Run it on a quiet machine. A change that makes parsing slower needs these numbers before and after.

## Yuku

The parser underneath is [Yuku](https://yuku.fyi). Its own benchmarks, natively and on npm, against Oxc, SWC, Babel, and Acorn, are on [yuku.fyi](https://yuku.fyi/#performance).
