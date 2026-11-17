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

export const technologyHref = (slug: string) => `/docs/references/technologies/${slug}/`;
