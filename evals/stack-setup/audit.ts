// Reviewer-only, opt-in registry lookup. Never read or execute a candidate project.
import { readFileSync } from "node:fs";
import { Schema } from "effect";
import pins from "../../skills/stack-setup/assets/defaults/versions.json" with { type: "json" };

const Choice = Schema.Struct({
  version: Schema.String,
  reason: Schema.Trim.check(Schema.isNonEmpty()),
});
const readChoices = Schema.decodeUnknownSync(
  Schema.fromJsonString(Schema.Record(Schema.String, Choice)),
);
const decodeRegistry = Schema.decodeUnknownSync(
  Schema.Struct({
    "dist-tags": Schema.Struct({ latest: Schema.String }),
    time: Schema.Record(Schema.String, Schema.String),
    versions: Schema.Record(Schema.String, Schema.Unknown),
  }),
);
const decodeManifest = Schema.decodeUnknownSync(
  Schema.Struct({
    engines: Schema.optional(Schema.Unknown),
    peerDependencies: Schema.optional(Schema.Unknown),
    peerDependenciesMeta: Schema.optional(Schema.Unknown),
    deprecated: Schema.optional(Schema.Unknown),
  }),
);

const choices = readChoices(process.argv[2] ? readFileSync(process.argv[2], "utf8") : "{}");
const checked = new Date().toISOString();
const packages = ["pnpm", ...Object.keys({ ...pins.dependencies, ...pins.devDependencies })];
const order = new Intl.Collator("en", { numeric: true });
const rows = new Map<string, unknown>();
for (const name of packages) {
  const response = await fetch("https://registry.npmjs.org/" + encodeURIComponent(name));
  if (!response.ok) {
    throw new Error(name + ": " + response.status);
  }
  const metadata = decodeRegistry(await response.json());
  const stable = Object.keys(metadata.versions)
    .filter((v) => /^\d+\.\d+\.\d+$/.test(v))
    .sort(order.compare)
    .reverse();
  const choice = choices[name];
  const version =
    choice?.version ??
    stable.find((v) => Date.parse(checked) - Date.parse(metadata.time[v]) >= 86_400_000);
  if (!version || !metadata.time[version]) {
    throw new Error("Review selection for " + name);
  }
  const manifest = decodeManifest(metadata.versions[version]);
  rows.set(name, {
    latest: metadata["dist-tags"].latest,
    stable: stable[0],
    version,
    published: metadata.time[version],
    checked,
    ...manifest,
    reason: choice?.reason,
  });
}
process.stdout.write(JSON.stringify(Object.fromEntries(rows), undefined, 2) + "\n");
