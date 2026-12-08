import { Hero } from "../components/Hero";
import { renderPage } from "../layouts/Page";

export const renderNotFound = () =>
  renderPage(
    {
      title: "Page not found",
      description: "This page could not be found. Return to The Stack documentation.",
    },
    (h) =>
      h.main.attrs({ id: "main", tabindex: "-1" }).children(
        Hero(h, {
          eyebrow: "404",
          title: "Page not found.",
          children: h.p(
            "The page may have moved. ",
            h.a.attr("href", "/docs/introduction").children("Start with the introduction"),
            " or ",
            h.a.attr("href", "/").children("return home"),
            ".",
          ),
        }),
      ),
  );
