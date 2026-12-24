import { docs, sectionOrder } from "./content";

export const navigation = sectionOrder.map((label) => ({
  label,
  pages: docs
    .filter(({ data }) => data.section === label)
    .map(({ href, data }) => ({ title: data.title, href })),
}));

export type Navigation = typeof navigation;
