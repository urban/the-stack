// Reviewer-only, opt-in registry lookup. Never read or execute a candidate project.
import { readFileSync } from "node:fs";
import { z } from "zod";
import pins from "../../skills/stack-setup/assets/defaults/versions.json" with { type: "json" };

const choices = z
  .record(z.string(), z.object({ version: z.string(), reason: z.string().trim().min(1) }))
  .parse(process.argv[2] ? JSON.parse(readFileSync(process.argv[2], "utf8")) : {});
const checked = new Date().toISOString();
const packages = ["pnpm", ...Object.keys({ ...pins.dependencies, ...pins.devDependencies })];
const order = new Intl.Collator("en", { numeric: true });
const rows = new Map<string, unknown>();
for (const name of packages) {
  const response = await fetch("https://registry.npmjs.org/" + encodeURIComponent(name));
  if (!response.ok) throw new Error(name + ": " + response.status);
  const metadata = z
    .object({
      "dist-tags": z.object({ latest: z.string() }),
      time: z.record(z.string(), z.string()),
      versions: z.record(z.string(), z.unknown()),
    })
    .parse(await response.json());
  const stable = Object.keys(metadata.versions)
    .filter((v) => /^\d+\.\d+\.\d+$/.test(v))
    .sort(order.compare)
    .reverse();
  const choice = choices[name];
  const version =
    choice?.version ??
    stable.find((v) => Date.parse(checked) - Date.parse(metadata.time[v]) >= 86_400_000);
  if (!version || !metadata.time[version]) throw new Error("Review selection for " + name);
  const manifest = z
    .object({
      engines: z.unknown(),
      peerDependencies: z.unknown(),
      peerDependenciesMeta: z.unknown(),
      deprecated: z.unknown(),
    })
    .partial()
    .parse(metadata.versions[version]);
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
console.log(JSON.stringify(Object.fromEntries(rows), undefined, 2));
