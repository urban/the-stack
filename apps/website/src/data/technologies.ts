import { z } from "astro/zod";
import { principles, type PrincipleId } from "./principles";

export const technologySchema = z.object({
  name: z.string().min(1),
  target: z.string().min(1).optional(),
  role: z.string().min(1),
  principles: z
    .array(
      z.object({
        id: z.custom<PrincipleId>(
          (id) => typeof id === "string" && Object.hasOwn(principles, id),
          "Unknown stack principle",
        ),
        reason: z.string().min(1),
      }),
    )
    .min(1),
  resources: z
    .array(
      z.object({
        label: z.string().min(1),
        href: z.string().min(1),
        description: z.string().min(1),
      }),
    )
    .min(1),
  related: z.array(z.string().min(1)),
  catalog: z
    .object({
      order: z.number().int().nonnegative(),
      slugs: z.array(z.string().min(1)).min(1),
      role: z.string().min(1),
    })
    .optional(),
});

export type TechnologyEntry = {
  readonly id: string;
  readonly body?: string;
  readonly data: z.infer<typeof technologySchema>;
};

export const technologyCatalogId = "references/technologies";
export const technologyCatalogHref = `/docs/${technologyCatalogId}`;
export const technologyHref = (slug: string) => `${technologyCatalogHref}/${slug}`;

export const requireTechnology = (
  technologies: ReadonlyArray<TechnologyEntry>,
  slug: string,
  source: string,
) => {
  const technology = technologies.find(({ id }) => id === slug);
  if (!technology) throw new Error(`Unknown technology referenced by ${source}: ${slug}`);
  return technology;
};
