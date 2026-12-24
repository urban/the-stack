import { Schema } from "effect";
import { technologyHref } from "../data/routes";
import { requireTechnology } from "../data/technologies";
import type { TechnologyEntry } from "../data/technologies";
import { defineArticleBlocks } from "./ArticleDirectives";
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

  return defineArticleBlocks(definitions, {
    TechnologyCatalog: (h) =>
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
        ),
  });
};
