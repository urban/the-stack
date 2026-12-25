#!/bin/sh
# Exercise the shipped files with their own toolchain, outside the site's workspace.
set -eu

consumer=$(mktemp -d "${TMPDIR:-/tmp}/stack-setup.XXXXXXXX")
trap 'rm -rf "$consumer"' EXIT
assets=skills/stack-setup/assets/defaults
mkdir -p "$consumer/tooling/defaults" "$consumer/.changeset"
cp "$assets/changeset.json" "$consumer/.changeset/config.json"
for file in "$assets"/*.ts.txt "$assets"/*.json "$assets"/LICENSE; do
  name=${file##*/}
  if [ "$name" != changeset.json ]; then
    cp "$file" "$consumer/tooling/defaults/${name%.txt}"
  fi
done

cd "$consumer"
node --input-type=module <<'JS'
import { writeFileSync } from "node:fs";
import pins from "./tooling/defaults/versions.json" with { type: "json" };
const tools = [
  "@changesets/cli", "@cloudflare/oxlint-config", "@effect/tsgo", "@effect/vitest",
  "@types/node", "oxfmt", "oxlint", "tsrs", "typescript", "vitest",
];
writeFileSync("package.json", JSON.stringify({
  name: "setup-consumer", private: true, type: "module", version: "0.0.0",
  packageManager: pins.packageManager,
  dependencies: { effect: pins.dependencies.effect },
  devDependencies: Object.fromEntries(tools.map(name => [name, pins.devDependencies[name]])),
}));
JS

echo '{"extends":"./tooling/defaults/tsconfig.json","compilerOptions":{"types":["node"]}}' > tsconfig.json
echo 'export { default } from "./tooling/defaults/oxfmt.ts";' > oxfmt.config.ts
echo 'export { default } from "./tooling/defaults/oxlint.ts";' > oxlint.config.ts
echo 'import { testDefaults } from "./tooling/defaults/vitest.ts"; export default {test:testDefaults};' > vitest.config.ts
cat > consumer.test.ts <<'TS'
import { Effect } from "effect";
import { expect, it } from "@effect/vitest";
it.effect("runs an Effect", () => Effect.gen(function* () {
  expect(yield* Effect.succeed(42)).toBe(42);
}));
TS

pnpm install --no-frozen-lockfile
bin=./node_modules/.bin
"$bin/oxfmt" --write .
tsrs=$(node -p "require('./package.json').devDependencies.tsrs")
TSRS_FAST=1 "$bin/effect-tsgo" --tsrs-lint="$tsrs" oxlint --type-aware .
"$bin/tsrs" --noEmit --fast -p tsconfig.json
"$bin/vitest" run

echo 'export const identity = (value) => value;' > invalid.ts
if "$bin/tsrs" --noEmit --fast -p tsconfig.json > diagnostic.log 2>&1; then
  echo "Strict mode failed to reject implicit any" >&2
  exit 1
fi
grep 'TS7006' diagnostic.log
