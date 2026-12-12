import { Schema } from "effect";
import { Markdown, type Html } from "effect/ui/html";
import { requireTechnology, technologyHref, type TechnologyEntry } from "../data/technologies";
import styles from "./TechnologyCatalog.module.css";

const definitions = { TechnologyCatalog: Schema.Struct({}) };

export const technologyCatalogBlocks = (technologies: ReadonlyArray<TechnologyEntry>) => {
  const groups = technologies
    .flatMap(({ data }) => (data.catalog ? [data.catalog] : []))
    .sort((a, b) => a.order - b.order)
    .map(({ slugs, role }) => ({
      tools: slugs.map((slug) => requireTechnology(technologies, slug, "the technology catalog")),
      role,
    }));

  const TechnologyCatalog = (h: Html.H<never>) =>
    h.dl
      .class(styles["tool-list"])
      .children(
        groups.map(({ tools, role }) =>
          h.div(
            h.dt(
              tools.flatMap(({ id, data }, index) => [
                index > 0 ? " / " : undefined,
                h.a.attr("href", technologyHref(id)).children(data.name),
              ]),
            ),
            h.dd(role),
          ),
        ),
      );

  const views = { TechnologyCatalog };
  return {
    definitions,
    views: Markdown.islandsFor<typeof definitions, never, typeof views>(definitions, views),
  };
};
