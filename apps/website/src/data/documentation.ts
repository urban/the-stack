import { getCollection } from "astro:content";
import { sectionOrder } from "./navigation";
import { technologyHref } from "./technologies";

export async function getDocumentationPages() {
  const [docs, technologies] = await Promise.all([
    getCollection("docs"),
    getCollection("technologies"),
  ]);
  return [
    ...docs
      .sort(
        (a, b) =>
          sectionOrder.indexOf(a.data.section) - sectionOrder.indexOf(b.data.section) ||
          a.data.order - b.data.order,
      )
      .map(({ id, data }) => ({
        href: `/docs/${id}`,
        title: data.title,
        description: data.description,
        section: data.section as string,
      })),
    ...technologies
      .sort((a, b) => a.data.name.localeCompare(b.data.name))
      .map(({ id, data }) => ({
        href: technologyHref(id),
        title: data.name,
        description: data.role,
        section: "Technology references",
      })),
  ];
}
