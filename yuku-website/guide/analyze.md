---
title: Analyze
description: Scopes, bindings, references, imports, and exports for a TSRX file, or across a project.
---

# Analyze

`parse` with `analyze: true` also resolves the file's names with [Yuku's semantic model](https://yuku.fyi/javascript/semantic/): scopes, bindings, references, imports, and exports. TSRX's nodes take part like any other: an `@for` declares its item in its own block scope, and a name inside a template resolves to the binding around it.

```js
import { parse } from "@tsrx/yuku";
import { BindingFlags } from "yuku";

const source = `export function List({ items }) @{
  <ul>
    @for (const item of items; key item.id) {
      <li>{item.name}</li>
    }
  </ul>
}`;

const file = parse(source, { path: "List.tsrx", analyze: true });

file.bindings.map((binding) => binding.name); // ["List", "items", "item"]

const item = file.bindings.find((binding) => binding.name === "item");
item.scope.kind;                   // "block"
item.references.length;            // 2, in the key and in <li>
item.has(BindingFlags.Const);      // true
```

Without `analyze: true`, reading the semantic model throws. `file.reanalyze()` builds it again after you edit the tree.

## What a file holds

| Member | Is |
| --- | --- |
| `program`, `comments`, `diagnostics` | The program, every comment, and every diagnostic |
| `rootScope`, `scopes` | The module scope and every scope. `scope.find(name)` finds a name it declares, and `scope.lookup(name)` resolves one as code there would |
| `bindings`, `references` | Every declared name, and every use of one. A reference whose `binding` is `null` is a global or undeclared name |
| `imports`, `exports` | The file's records, with their `kind`, `name`, and `specifier` |
| `bindingOf(node)`, `referenceOf(node)`, `scopeOf(node)`, `parentOf(node)` | The semantic fact for a node of `program` |
| `capturesOf(fn)` | The outer bindings a function uses |

A binding has a `name`, `flags`, its `scope`, its `declarations`, and its `references`. Test flags with `binding.has(BindingFlags.Const)`, where `BindingFlags` comes from `yuku`. [Semantic analysis](https://yuku.fyi/javascript/semantic/) on yuku.fyi covers every member.

## A project

A Yuku `Project` analyzes a set of files and links their imports and exports, so a reference can be followed to its definition in another file. Pass it `core`, the TSRX build of Yuku that `@tsrx/yuku` exports, so it reads `.tsrx` files.

```js
import { core } from "@tsrx/yuku";
import { Project } from "yuku";

const project = new Project({ core });
project.set("/src/Button.tsrx", `export function Button({ label }) @{ <button>{label}</button> }`);
const app = project.set(
  "/src/App.tsrx",
  `import { Button } from "./Button.tsrx";\nexport function App() @{ <Button label="Save" /> }`,
);

const definition = app.rootScope.find("Button").definition();
definition.file.path;     // "/src/Button.tsrx"
definition.binding.name;  // "Button"
```

`set` replaces a file and `delete` removes one, so an editor or a watcher can keep one `Project` open. `project.diagnostics` has every file's diagnostics, and the imports that do not resolve. The default resolver follows relative paths as TypeScript does, without adding `.tsrx`, so write the extension in the import, or pass `resolve(specifier, importer)` to map specifiers your own way. [Projects](https://yuku.fyi/javascript/semantic/#projects) on yuku.fyi has the rest.
