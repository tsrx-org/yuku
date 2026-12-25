import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

// yuku's JavaScript reads the memory of the addon by fixed offsets, so both must be one version
test("package.json and the README name the Yuku version that build.zig.zon pins", () => {
  const version = /"yuku-(\d+\.\d+\.\d+)-/.exec(read("build.zig.zon"))![1];
  expect(JSON.parse(read("package.json")).dependencies.yuku).toBe(version);
  expect(read("README.md")).toContain(`npm install -E yuku@${version} @tsrx/yuku`);
});
