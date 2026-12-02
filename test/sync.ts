import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
// @ts-expect-error @tsrx/core types itself with JSDoc in JavaScript
import { parseModule } from "@tsrx/core";
import { parse, walk } from "yuku";

const SUITE = new URL("suite/", import.meta.url);
// what @tsrx/core reads, though TypeScript or JavaScript rejects it
const INVALID = new Set([
  "00b41a5bf04110a4", "03e0254effb8ba37", "046a0432b5e10828", "05bf225d67ac2440",
  "06b9da5c3b2ba63d", "06c5f754f9c6b69f", "0e662e2ac5c0f2bc", "0edead5e34fbe93f",
  "1487b545d8d56886", "17a7da2ecffc99db", "17c0c35b2306d2b7", "1921fed3a84e95df",
  "1a17d48d63d7ba92", "2017c317e54fc73f", "20bbd9595f256fee", "21f418b051597fce",
  "2ea5361c4f51fd53", "30419b11b1573854", "30593787127c97f8", "3286424a5a4eb213",
  "375640c4ac6f03eb", "382ef7d6cf91487d", "3b26dc47930b44f3", "4434fbb986868b86",
  "4831396fd57fd8dc", "4ad2292cb6c5c2d3", "4f2d1ba150bd3885", "4fc79685c678d689",
  "53fdf3baacb75f6e", "5a531b7c7e4dcd49", "5b70306f64b7d217", "5bb99b9ed538de0f",
  "5fcdcfed4d982d43", "604debf0436139f0", "60aef92b4569debb", "62d924e13ca363a8",
  "67c1824a76aa7921", "69d71cf0f0d1e653", "6b8c72824618a7bc", "6e79f0f5dc16f183",
  "79224810459dabf5", "7a124a575aba8a10", "7d7db2cf2bb278c5", "819505ef270506a6",
  "82aacf29fbfac42a", "85b3ad977cb2038b", "860fd9e8c7f4abc6", "8b12d1cd17d8ef66",
  "8beaabe25ab7e0a8", "8d40d22613fade37", "92f58361cc961669", "947f1b1ec6b95d8b",
  "971e441ac9d71d0c", "9c316189d37682ae", "9c86658e3d7b7642", "a380b5fb1e00b230",
  "a3c7175bfa15863d", "a8d3fc32304d60c8", "b157692ce8fc97a3", "b2cc7187174e7ec0",
  "b30777a5fc66c24d", "b6168d0f38ea4e86", "bb973fae37489866", "bcad8dad8608240f",
  "c0be4f1b9c130e52", "cfd0ea336be5a40c", "d3b84d1b845596d2", "d53e6511372ffb49",
  "d5e3c35e372c2d7f", "d6a4ddc42d8e3bda", "d8c539fe79cea786", "da23e904f03aae04",
  "dc57aa324ea9503d", "e2a92500462cde6f", "e7d4df0aaf34f4d5", "e8ada8335f071d59",
  "e9b71e68515c76c2", "ecaef963b0330e6d", "edfabdb2f0ebc4fa", "ee1a36a98f884874",
  "ef40801075f325d2", "f39371286a37392f", "f63da0d6106f19e0", "fc92b3a60abd97c8",
]);
const { version } = JSON.parse(
  readFileSync(new URL("../node_modules/@tsrx/core/package.json", import.meta.url), "utf8"),
);

const repo = mkdtempSync(join(tmpdir(), "tsrx-"));
try {
  const git = (...args: string[]) => execFileSync("git", args, { cwd: repo, encoding: "utf8" });
  git(
    ...["-c", "advice.detachedHead=false", "clone", "--quiet", "--depth=1", "--filter=blob:none"],
    ...["--sparse", `--branch=@tsrx/core@${version}`, "https://github.com/tsrx-org/tsrx.git", "."],
  );
  git("sparse-checkout", "set", "--no-cone", "/**/*.tsrx", "/packages/tsrx/tests/**/*.test.js");

  const sources = new Set<string>();
  for (const path of git("ls-files").split("\n")) {
    if (path.endsWith(".tsrx")) sources.add(readFileSync(join(repo, path), "utf8"));
    if (!path.startsWith("packages/tsrx/tests/") || !path.endsWith(".test.js")) continue;
    const { program } = parse(readFileSync(join(repo, path), "utf8"), { lang: "js" });
    walk(program, {
      Literal(node) {
        if (typeof node.value === "string") sources.add(node.value);
      },
      TemplateLiteral(node) {
        if (node.expressions.length === 0) sources.add(node.quasis[0]!.value.cooked ?? "");
      },
    });
  }

  rmSync(SUITE, { recursive: true, force: true });
  const counts = { pass: 0, fail: 0 };
  for (const source of sources) {
    const name = createHash("sha256").update(source).digest("hex").slice(0, 16);
    const kind = INVALID.has(name) ? "fail" : expected(source);
    if (kind === null) continue;
    mkdirSync(new URL(kind, SUITE), { recursive: true });
    writeFileSync(new URL(`${kind}/${name}.tsrx`, SUITE), source);
    counts[kind]++;
  }
  console.log(`@tsrx/core@${version}: ${counts.pass} pass, ${counts.fail} fail`);
} finally {
  rmSync(repo, { recursive: true, force: true });
}

function expected(source: string): "pass" | "fail" | null {
  const errors: { code?: string }[] = [];
  try {
    parseModule(source, "App.tsrx", { collect: true, errors });
  } catch (error) {
    errors.push(error as { code?: string });
  }
  const codes = errors.map((e) => e.code ?? "").filter((code) => code.startsWith("TSRX"));
  if (codes.length > 0) return "fail";
  return errors.length === 0 && /[<@{;=(]/.test(source) ? "pass" : null;
}
