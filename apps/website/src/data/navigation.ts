import { getCollection } from "astro:content";

export const sectionOrder = ["Start here", "Concepts", "References"] as const;

export async function getNavigation() {
  const entries = await getCollection("docs");
  return sectionOrder.map((label) => ({
    label,
    pages: entries
      .filter(({ data }) => data.section === label)
      .sort((a, b) => a.data.order - b.data.order)
      .map(({ id, data }) => ({ title: data.title, href: `/docs/${id}` })),
  }));
}

export type Navigation = Awaited<ReturnType<typeof getNavigation>>;
