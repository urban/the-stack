import { docs, documentationHref, sectionOrder } from "./content";

export const navigation = sectionOrder.map((label) => ({
  label,
  pages: docs
    .filter(({ data }) => data.section === label)
    .map(({ id, data }) => ({ title: data.title, href: documentationHref(id) })),
}));

export type Navigation = typeof navigation;
