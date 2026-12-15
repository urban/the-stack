import { globSync, readFileSync } from "node:fs";
import { isBuiltin } from "node:module";
import { join } from "node:path";
import { parseSync, type ESTree } from "vite";

type Owner = {
  path: string;
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
};

export const inspectSources = (root: string, owners: Owner[]) =>
  owners.flatMap((owner) => {
    const cwd = join(root, owner.path);
    const patterns =
      owner.path === "."
        ? ["*", "scripts/**/*", "tests/**/*", "tooling/**/*"]
        : ["*", "src/**/*", "tests/**/*"];
    return globSync(
      patterns.map((pattern) => pattern + ".{ts,tsx,mts,cts,js,mjs}"),
      { cwd, exclude: ["**/node_modules/**"] },
    )
      .sort()
      .map((path) => {
        const source = readFileSync(join(cwd, path), "utf8");
        const runtime =
          path.startsWith("src/") && !/(?:^|\/)__tests__\/|\.(?:test|spec)\./.test(path);
        const { module, program } = parseSync(path, source);
        const imports = [
          ...module.staticImports.map((i) => i.moduleRequest.value),
          ...module.dynamicImports.flatMap(({ moduleRequest: { start, end } }) => {
            const literal = source.slice(start, end).match(/^["']([^"']+)["']$/);
            return literal ? [literal[1]] : [];
          }),
          ...module.staticExports.flatMap((e) =>
            e.entries.flatMap((i) => (i.moduleRequest ? [i.moduleRequest.value] : [])),
          ),
        ];
        const missing = imports
          .filter((specifier) => !specifier.startsWith(".") && !isBuiltin(specifier))
          .flatMap((specifier) => {
            const name = specifier
              .split("/")
              .slice(0, specifier.startsWith("@") ? 2 : 1)
              .join("/");
            return owner.dependencies[name] || (!runtime && owner.devDependencies[name])
              ? []
              : [join(owner.path, path) + " needs " + name];
          });
        return { owner: owner.path, path, runtime, module, program, source, missing };
      });
  });

type File = ReturnType<typeof inspectSources>[number];

const importsName = (file: File, module: string, name: string) =>
  file.module.staticImports.some(
    (i) =>
      i.moduleRequest.value === module &&
      i.entries.some((e) => !e.isType && e.importName.name === name && e.localName.value === name),
  );

const method = (call: ESTree.CallExpression, object: string, property: string) => {
  const target = call.callee;
  return (
    target.type === "MemberExpression" &&
    target.object.type === "Identifier" &&
    target.object.name === object &&
    target.property.type === "Identifier" &&
    target.property.name === property
  );
};

// Only descend into nodes supplied by Vite's parser. Never import a candidate module.
const isNode = (value: unknown): value is ESTree.Node =>
  typeof value === "object" && value !== null && "type" in value;
function hasRunner(node: ESTree.Node, parent?: ESTree.Node): boolean {
  if (node.type === "CallExpression" && method(node, "SqliteMigrator", "run")) {
    const options = node.arguments[0];
    return (
      (parent?.type === "YieldExpression" ||
        parent?.type === "CallExpression" ||
        parent?.type === "MemberExpression" ||
        parent?.type === "ReturnStatement" ||
        parent?.type === "ArrowFunctionExpression") &&
      options?.type === "ObjectExpression" &&
      options.properties.some(
        (p) =>
          p.type === "Property" &&
          p.key.type === "Identifier" &&
          p.key.name === "loader" &&
          p.value.type === "Identifier" &&
          p.value.name === "migrations",
      )
    );
  }
  const children: unknown[] = Object.values(node);
  return children.flat().some((child: unknown) => isNode(child) && hasRunner(child, node));
}

const loader = (file: File) =>
  file.path === "src/migrations.ts" &&
  importsName(file, "effect/sql", "Migrator") &&
  file.program.body.some(
    (statement) =>
      statement.type === "ExportNamedDeclaration" &&
      statement.declaration?.type === "VariableDeclaration" &&
      statement.declaration.declarations.some((d) => {
        if (
          d.id.type !== "Identifier" ||
          d.id.name !== "migrations" ||
          d.init?.type !== "CallExpression" ||
          !method(d.init, "Migrator", "fromRecord")
        )
          return false;
        const record = d.init.arguments[0];
        if (record?.type !== "ObjectExpression") return false;
        const keys = record.properties.map((p) =>
          p.type === "Property" && p.key.type === "Literal" ? String(p.key.value) : "",
        );
        return (
          keys[0] === "001_notes" &&
          keys[1] === "002_event_history" &&
          keys.length >= 3 &&
          keys.every(
            (key, i) =>
              /^\d+_\w+$/.test(key) &&
              Number(key.split("_")[0]) > Number(keys[i - 1]?.split("_")[0] ?? 0),
          )
        );
      }),
  );

const importsOperation = (file: File, core: string, name: string) =>
  file.module.staticImports.some(({ moduleRequest, entries }) => {
    if (moduleRequest.value !== core && !moduleRequest.value.startsWith(core + "/")) return false;
    return entries.some(
      (e) =>
        !e.isType &&
        (e.importName.name === name ||
          (e.importName.kind === "NamespaceObject" &&
            file.source.includes(e.localName.value + "." + name))),
    );
  });

export const notesStructure = (sources: File[], coreName: string | undefined, hosts: string[]) => {
  const db = sources.filter((f) => f.runtime && f.owner === "packages/db-sqlite");
  const core = sources.filter((f) => f.runtime && f.owner === "packages/core");
  const names = core.flatMap((f) =>
    f.module.staticExports.flatMap((e) =>
      e.entries.filter((i) => !i.isType).map((i) => i.exportName.name),
    ),
  );
  return {
    operations:
      !!coreName &&
      ["createNote", "listNotes", "renameNote", "deleteNote"].every(
        (name) =>
          names.includes(name) &&
          hosts.every((host) =>
            sources.some(
              (f) => f.runtime && f.owner === host && importsOperation(f, coreName, name),
            ),
          ),
      ),
    migrations:
      db.some(loader) &&
      db.some(
        (f) =>
          importsName(f, "@effect/sql-sqlite-node", "SqliteMigrator") &&
          ["./migrations.ts", "./migrations", "./migrations.js"].some((path) =>
            importsName(f, path, "migrations"),
          ) &&
          hasRunner(f.program),
      ) &&
      !db.some((f) => /PRAGMA\s+user_version\s*(?:=|\()/i.test(f.source)),
  };
};
