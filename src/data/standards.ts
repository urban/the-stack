import { createHash } from "node:crypto";
import { z } from "zod";

const sha = (text: string) => createHash("sha256").update(text).digest("hex");
const revision = z.strictObject({
  id: z.string().regex(/^[a-f0-9]{16}$/),
  changes: z.record(
    z.string().regex(/^\/(?:llms\.txt|docs\/[a-z0-9/-]+)$/),
    z.union([z.literal("removed"), z.string().regex(/^[a-f0-9]{64}$/)]),
  ),
});
type Revision = z.infer<typeof revision>;

const revisionId = (previous: string, changes: Revision["changes"]) =>
  sha(
    JSON.stringify([
      previous,
      Object.keys(changes)
        .sort()
        .map((path) => [path, changes[path]]),
    ]),
  ).slice(0, 16);

export const standardsHistory = (stored: unknown, sources: Record<string, string>) => {
  const history = z.array(revision).parse(stored);
  const known = new Map<string, string>();
  let previous = "";
  for (const { id, changes } of history) {
    if (id !== revisionId(previous, changes)) throw new Error(`Broken standards history at ${id}`);
    for (const [path, digest] of Object.entries(changes)) {
      if (digest === "removed") known.delete(path);
      else known.set(path, digest);
    }
    previous = id;
  }

  const changes: Revision["changes"] = {};
  for (const path of Object.keys(sources).sort()) {
    const digest = sha(sources[path].replaceAll("\r\n", "\n"));
    if (known.get(path) !== digest) changes[path] = digest;
    known.delete(path);
  }
  for (const path of known.keys()) changes[path] = "removed";
  if (Object.keys(changes).length) {
    history.push(revision.parse({ id: revisionId(previous, changes), changes }));
  }
  return history;
};

export const standardsMarkdown = (history: readonly Revision[], titles: Map<string, string>) => {
  const active = new Set<string>();
  const entries = history.map(({ id, changes }, index) => {
    const topics = Object.entries(changes).map(([href, digest]) => {
      const action = digest === "removed" ? "Removed" : active.has(href) ? "Changed" : "Added";
      if (digest === "removed") active.delete(href);
      else active.add(href);
      const title = titles.get(href);
      const topic = title ? `[${title}](${href})` : `\`${href}\``;
      return `- ${action} ${topic}`;
    });
    return `## ${id}\n\n${index ? "" : "Initial baseline\n\n"}${topics.join("\n")}`;
  });
  return entries.reverse().join("\n\n");
};
