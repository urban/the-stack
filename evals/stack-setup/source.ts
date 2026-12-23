import { globSync, readFileSync } from "node:fs";
import { isBuiltin } from "node:module";
import { join } from "node:path";
import { parseSync } from "vite";
import type { ESTree } from "vite";

type Owner = {
  path: string;
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
};

export const inspectSources = (root: string, owners: Array<Owner>) =>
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
  const children: Array<unknown> = Object.values(node);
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
        ) {
          return false;
        }
        const record = d.init.arguments[0];
        if (record?.type !== "ObjectExpression") {
          return false;
        }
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

function* nodes(node: ESTree.Node): Generator<ESTree.Node> {
  yield node;
  const children: Array<unknown> = Object.values(node);
  for (const child of children.flat()) {
    if (isNode(child)) {
      yield* nodes(child);
    }
  }
}

const operations = ["createNote", "listNotes", "renameNote", "deleteNote"];

const usesOperation = (file: File, core: string, name: string) =>
  file.module.staticImports.some(({ moduleRequest, entries }) => {
    if (moduleRequest.value !== core && !moduleRequest.value.startsWith(core + "/")) {
      return false;
    }
    return entries.some((entry) => {
      if (entry.isType) {
        return false;
      }
      const matches = (node: ESTree.Node) =>
        entry.importName.kind === "NamespaceObject"
          ? node.type === "MemberExpression" &&
            node.object.type === "Identifier" &&
            node.object.name === entry.localName.value &&
            node.property.type === "Identifier" &&
            node.property.name === name
          : entry.importName.name === name &&
            node.type === "Identifier" &&
            node.name === entry.localName.value;
      for (const node of nodes(file.program)) {
        if (node.type === "CallExpression" && matches(node.callee)) {
          return true;
        }
        // Mono exports listNotes as an Effect value. It can also be a function.
        if (name === "listNotes") {
          if (node.type === "MemberExpression" && matches(node.object)) {
            return true;
          }
          if (node.type === "ArrowFunctionExpression" && matches(node.body)) {
            return true;
          }
          if (
            (node.type === "ReturnStatement" || node.type === "YieldExpression") &&
            node.argument &&
            matches(node.argument)
          ) {
            return true;
          }
          if (node.type === "CallExpression" && node.arguments.some(matches)) {
            return true;
          }
        }
      }
      return false;
    });
  });

// Empty string means an explicit object lacks an error schema. Leave opaque
// options to the mandatory contracts review. Never evaluate a candidate helper.
const rpcError = (file: File, options: ESTree.Node | undefined): string | undefined => {
  if (!options) {
    return "";
  }
  if (options.type !== "ObjectExpression") {
    return undefined;
  }
  for (const p of options.properties.toReversed()) {
    if (p.type === "SpreadElement") {
      const source = p.argument;
      if (source.type !== "Identifier") {
        return undefined;
      }
      const local = file.program.body
        .flatMap((statement) =>
          statement.type === "VariableDeclaration" && statement.kind === "const"
            ? statement.declarations
            : [],
        )
        .find((d) => d.id.type === "Identifier" && d.id.name === source.name);
      if (
        local?.init?.type !== "ObjectExpression" ||
        local.init.properties.some((item) => item.type === "SpreadElement")
      ) {
        return undefined;
      }
      const inherited = rpcError(file, local.init);
      if (inherited !== "") {
        return inherited;
      }
    } else if (p.computed) {
      return undefined;
    } else if (
      (p.key.type === "Identifier" && p.key.name === "error") ||
      (p.key.type === "Literal" && p.key.value === "error")
    ) {
      return file.source.slice(p.value.start, p.value.end).replaceAll(/\s+/g, "");
    }
  }
  return "";
};

const rpcStructure = (core: Array<File>) => {
  const schemas = new Map<string, string | undefined>();
  for (const file of core) {
    for (const node of nodes(file.program)) {
      if (node.type !== "CallExpression" || !method(node, "Rpc", "make")) {
        continue;
      }
      const [tag, options] = node.arguments;
      if (tag?.type !== "Literal" || typeof tag.value !== "string") {
        continue;
      }
      const verb = tag.value.toLowerCase().replace(/notes?$/, "");
      schemas.set(verb, rpcError(file, options));
    }
  }
  const verbs = ["list", "create", "rename", "delete"];
  const errors = verbs.flatMap((verb) => {
    const schema = schemas.get(verb);
    return schema === undefined ? [] : [schema];
  });
  return {
    rpcOperations: verbs.every((verb) => schemas.has(verb)) && !schemas.has("change"),
    rpcErrors: !errors.includes("") && new Set(errors).size === errors.length,
  };
};

export const notesStructure = (
  sources: Array<File>,
  coreName: string | undefined,
  hosts: Array<string>,
) => {
  const db = sources.filter((f) => f.runtime && f.owner === "packages/db-sqlite");
  const core = sources.filter((f) => f.runtime && f.owner === "packages/core");
  const names = new Set(
    core.flatMap((f) =>
      f.module.staticExports.flatMap((e) =>
        e.entries.filter((i) => !i.isType).map((i) => i.exportName.name),
      ),
    ),
  );
  return {
    operations:
      !!coreName &&
      operations.every(
        (name) =>
          names.has(name) &&
          hosts.every((host) =>
            sources.some((f) => f.runtime && f.owner === host && usesOperation(f, coreName, name)),
          ),
      ),
    ...(hosts.includes("apps/server") ? rpcStructure(core) : null),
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
