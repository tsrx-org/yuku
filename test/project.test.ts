import { expect, test } from "bun:test";
import { core } from "@tsrx/yuku";
import { Project } from "yuku";

test("a Project with the TSRX core links an import from one .tsrx file to another", () => {
  const project = new Project({ core });
  const button = project.set(
    "/app/Button.tsrx",
    "export function Button({ label }) @{ <button>{label}</button> }",
  );
  const app = project.set(
    "/app/App.tsrx",
    'import { Button } from "./Button.tsrx";\nexport function App() @{ <Button label="Save" /> }',
  );

  expect(project.diagnostics.filter((d) => d.severity === "error")).toEqual([]);
  expect(app.dependencies).toEqual([button]);
  expect(button.dependents).toEqual([app]);

  const imported = app.rootScope.find("Button");
  expect(imported).not.toBeNull();
  const definition = imported!.definition();
  expect(definition?.file).toBe(button);
  expect(definition?.binding).toBe(button.resolveExport("Button")?.binding ?? null);
  expect(definition?.binding?.findReferences().map((r) => r.file)).toContain(app);
});
