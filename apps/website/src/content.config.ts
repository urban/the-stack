import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { technologySchema } from "./data/technologies";

const docs = defineCollection({
  // Remove the temporary MDX exception when the technology catalog moves to Effect UI.
  loader: glob({
    pattern: ["**/*.md", "references/technologies.mdx"],
    base: "./src/content/docs",
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    section: z.enum(["Start here", "Concepts", "References"]),
    order: z.number().int().nonnegative(),
  }),
});

const technologies = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/technologies" }),
  schema: technologySchema,
});

export const collections = { docs, technologies };
