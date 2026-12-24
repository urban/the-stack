import { createHash } from "node:crypto";
import { Schema } from "effect";

const RevisionId = Schema.String.check(Schema.isPattern(/^[a-f0-9]{16}$/)).pipe(
  Schema.brand("RevisionId"),
);
export type RevisionId = typeof RevisionId.Type;
const ContentDigest = Schema.String.check(Schema.isPattern(/^[a-f0-9]{64}$/)).pipe(
  Schema.brand("ContentDigest"),
);
const Changes = Schema.Record(
  Schema.String.check(Schema.isPattern(/^\/(?:llms\.txt|docs\/[a-z0-9/-]+)$/)),
  Schema.Union([Schema.Literal("removed"), ContentDigest]),
);
const Revision = Schema.Struct({ id: RevisionId, changes: Changes });
type Revision = typeof Revision.Type;

// A nonmatching record key must fail validation before it can disappear from the history.
const decodeHistory = Schema.decodeUnknownSync(Schema.Array(Revision), {
  onExcessProperty: "error",
});
const decodeChanges = Schema.decodeUnknownSync(Changes, { onExcessProperty: "error" });

const sha = (text: string) => createHash("sha256").update(text).digest("hex");
const revisionId = (previous: Revision["id"] | "", changes: Revision["changes"]) =>
  RevisionId.make(
    sha(
      JSON.stringify([
        previous,
        Object.keys(changes)
          .sort()
          .map((path) => [path, changes[path]]),
      ]),
    ).slice(0, 16),
  );

export const standardsHistory = (stored: unknown, sources: Record<string, string>) => {
  const history = decodeHistory(stored);
  const known = new Map<string, typeof ContentDigest.Type>();
  let previous: Revision["id"] | "" = "";
  for (const { id, changes } of history) {
    if (id !== revisionId(previous, changes)) {
      throw new Error(`Broken standards history at ${id}`);
    }
    for (const [path, digest] of Object.entries(changes)) {
      if (digest === "removed") {
        known.delete(path);
      } else {
        known.set(path, digest);
      }
    }
    previous = id;
  }

  const changes: Record<string, string> = {};
  for (const path of Object.keys(sources).sort()) {
    if (!sources[path].isWellFormed()) {
      throw new Error(`Invalid Unicode in standards source: ${path}`);
    }
    const digest = sha(sources[path].replaceAll("\r\n", "\n"));
    if (known.get(path) !== digest) {
      changes[path] = digest;
    }
    known.delete(path);
  }
  for (const path of known.keys()) {
    changes[path] = "removed";
  }
  if (!Object.keys(changes).length) {
    return history;
  }
  const next = decodeChanges(changes);
  return [...history, { id: revisionId(previous, next), changes: next }];
};

export const standardsMarkdown = (
  history: ReadonlyArray<Revision>,
  titles: Map<string, string>,
) => {
  const active = new Set<string>();
  const entries = history.map(({ id, changes }, index) => {
    const topics = Object.entries(changes).map(([href, digest]) => {
      const action = digest === "removed" ? "Removed" : active.has(href) ? "Changed" : "Added";
      if (digest === "removed") {
        active.delete(href);
      } else {
        active.add(href);
      }
      const title = titles.get(href);
      const topic = title ? `[${title}](${href})` : `\`${href}\``;
      return `- ${action} ${topic}`;
    });
    return `## ${id}\n\n${index ? "" : "Initial baseline\n\n"}${topics.join("\n")}`;
  });
  return entries.reverse().join("\n\n");
};
