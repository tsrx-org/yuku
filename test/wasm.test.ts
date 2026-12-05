import { expect, test } from "bun:test";
import wasm from "@tsrx/yuku/wasm";
import { Core, parse } from "yuku";

test("@tsrx/yuku/wasm is the TSRX core as base64 WebAssembly", () => {
  const file = parse("export function A() @{ <p>{1}</p> }", { path: "A.tsrx", core: new Core({ wasm }) });
  expect(file.diagnostics).toEqual([]);
  const fn = file.program.body[0] as unknown as { declaration: { body: { type: string } } };
  expect(fn.declaration.body.type).toBe("JSXCodeBlock");
});
