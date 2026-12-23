import { parse } from "yaml";
import { z } from "zod";
import { technologySchema } from "./technologies";

export const sectionOrder = ["Start here", "Concepts", "In practice", "References"] as const;

const docsSchema = z.object({
  title: z.string(),
  description: z.string(),
  section: z.enum(sectionOrder),
  order: z.number().int().nonnegative(),
});

const collect = <T extends z.ZodType>(
  sources: Record<string, string>,
  directory: string,
  schema: T,
) =>
  Object.entries(sources).map(([path, source]) => {
    const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source);
    if (!frontmatter) throw new Error(`Missing frontmatter in ${path}`);
    try {
      const data: unknown = parse(frontmatter[1]);
      return {
        source,
        id: path.slice(directory.length, -".md".length),
        body: source.slice(frontmatter[0].length),
        data: schema.parse(data),
      };
    } catch (cause) {
      throw new Error(`Invalid frontmatter in ${path}`, { cause });
    }
  });

export const docs = collect(
  import.meta.glob<string>("../content/docs/**/*.md", {
    eager: true,
    query: "?raw",
    import: "default",
  }),
  "../content/docs/",
  docsSchema,
).sort(
  (a, b) =>
    sectionOrder.indexOf(a.data.section) - sectionOrder.indexOf(b.data.section) ||
    a.data.order - b.data.order,
);

export const technologies = collect(
  import.meta.glob<string>("../content/technologies/*.md", {
    eager: true,
    query: "?raw",
    import: "default",
  }),
  "../content/technologies/",
  technologySchema,
).sort((a, b) => a.data.name.localeCompare(b.data.name));

export const documentationHref = (id: string) => `/docs/${id}`;
