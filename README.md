# The Stack

A practical blueprint for building applications with AI agents. This first release
is a static website for engineers to understand the values, principles, architecture,
tools, and tradeoffs behind the approach. The development path starts with capability
contracts, composes behavior through those contracts, and selects implementations
at the application boundary. Keep human-facing content, tool guidance, and
`/llms.txt` aligned with that responsibility model.

## Development

Use Node **26.13.0** from `.node-version` and pnpm **12.18.0** from `packageManager`.
These are the selected build tools, not a claim that they are the latest releases.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm dev
```

Open the local URL printed by Astro, normally `http://localhost:4321`.

### Inspect the Markdown copy action

1. In Chromium, open `http://localhost:4321/docs/introduction` and click
   **Copy as Markdown**.
2. Click **Open the Effect UI inspector** in the lower-right corner. Under
   **Messages**, select `Pressed` and look at **Model** for the change from
   `idle` to `copying`. The **Commands** tab shows `docs/CopyArticle` with
   `/docs/introduction.md` as its argument.
3. Select `Finished` and look at **Model** for the change from `copying` to
   `copied` after the clipboard write. A denied clipboard write records
   `failed` and the page offers the **View as Markdown** link.

Use localhost so the browser's Clipboard API is available. The in-page
inspector uses the site's existing development server. It has no separate
endpoint or port. The production build serves only the small clipboard script
on docs pages.

```sh
pnpm format        # write formatting fixes, including Astro templates
pnpm lint          # safe type-aware lint fixes and TypeScript compiler diagnostics
pnpm typecheck     # Astro diagnostics for the website
pnpm test          # build, tooling/static acceptance tests, and browser tests
pnpm check         # format -> lint -> typecheck -> test
pnpm build         # static output in apps/website/dist/
pnpm preview       # preview the production build
```

`pnpm check` is the complete feedback loop for people and agents. Formatting
writes changes automatically. Linting applies safe fixes, fails on unresolved
diagnostics, then normalizes the formatting of its repairs. Compiler or test
failures block the gate; correct them and rerun it. Inspect the resulting diff.

Installation runs `prepare` to install Lefthook. Its pre-commit hook runs the same
`pnpm check` and stages repairs only for already-staged paths. Lefthook temporarily
hides unstaged edits in partially staged files and restores
them after checks; unrelated edits remain outside the commit. Conflicts while
restoring edits must stop the commit for review. Repairs to other files remain
unstaged for review. Agents must never bypass hooks or weaken checks
to obtain a passing result. The CI workflow runs the same gate and rejects any
tracked changes left by automatic fixes. Configure its status as required in the
Git host's branch protection to enforce it remotely.

Browser acceptance checks use Playwright and axe. To run just that suite after
installing Chromium, use:

```sh
pnpm test:browser
```

Set `WEBSITE_URL` to test an already running server instead. The suite checks all
generated pages at four viewport sizes, audits accessibility on desktop and
selected mobile pages, and exercises keyboard access and a representative reader
journey through the homepage, documentation, technology catalog, and a section
link. HTTP responses and legacy redirects run once in the `routes` project.
Screenshots and axe findings are attached to the HTML report; failed tests also
retain browser traces. Open the report with `pnpm exec playwright show-report`.
Generated reports and artifacts stay in ignored `playwright-report/` and
`test-results/` directories.

`pnpm test` runs the generated-file tests in `tests/website.test.ts` with Vitest.
These check metadata, every internal link and fragment, documentation navigation,
and rendered MDX/catalog content without launching a browser. The client-script
check permits only the docs Markdown clipboard control and rejects scripts on
other pages. Tests allow copy edits and layout
changes; they do not require specific wording, focus-outline styles, or sidebar
repositories to prove repairs are staged, failures block commits, and partial
edits are preserved. Both website suites discover pages from the production build through
`tests/site.ts`. Screenshots support manual review rather than automated visual
comparisons.

## Authoring

The site is a pnpm workspace with the website in `apps/website`. Astro generates
static HTML; MDX adds component authoring without requiring a client framework.

- `apps/website/src/content/docs/`: documentation in Markdown and MDX.
- `apps/website/src/content/technologies/`: tool metadata in frontmatter and narratives in Markdown.
- `apps/website/src/content.config.ts`: validated document metadata.
- `apps/website/src/layouts/`: common page and documentation layouts.
- `apps/website/src/components/`: reusable server-rendered MDX components.
- `apps/website/src/pages/`: landing page, document renderer, tool references,
  not-found page, and the generated agent overview.

Each document supplies frontmatter:

```yaml
title: Example concept
description: One sentence describing what the reader will learn.
section: Concepts
order: 5
```

Sections are `Start here`, `Concepts`, and `References`. `order` determines the
reading order within a section. A file at `concepts/example.md` becomes
`/docs/concepts/example`. Its Markdown version is available at
`/docs/concepts/example.md`. Navigation and `/llms.txt` use the same metadata, so
new documents do not require a second list of titles or links.

Technology filenames determine their URLs. Their frontmatter supplies `name`,
`role`, optional `target`, `principles`, `resources`, and `related` technology slugs.
The first technology in each catalog group also defines `catalog` with its `order`,
group `role`, and ordered `slugs`. This metadata drives both the catalog and tool
reference pages; keep each technology in exactly one catalog group.

Use `.md` for documentation. The composition diagram and technology catalog
use Markdown directives rendered by Effect UI at build time. Content is
available in rendered HTML before JavaScript runs. The only client script copies
a documentation page’s Markdown to the clipboard and reports success or failure.
View as Markdown and all reading/navigation work without JavaScript. No other
client scripts, external fonts, analytics, or account system are shipped.

Markdown routes render the same article as HTML, including rendered directives and
technology metadata, then convert its heading, summary, and content at build time.
Navigation and page controls are excluded. `/llms.txt` lists the Markdown version
of every docs page, including individual technology references. The homepage has
no Markdown version or copy controls.

Oxlint's `options.typeCheck` setting checks root/test TypeScript through oxlint-tsgolint,
without a separate `tsc --noEmit` step. Astro's diagnostics use the
website-local TypeScript 6 compiler API because of its compatibility requirements;
neither the static build nor the native compiler substitutes for `astro check`.

Oxlint and oxlint-tsgolint enforce type-aware rules for maintained JavaScript and
TypeScript. Oxlint has no Astro template linting; keep Astro diagnostics and browser
checks for that coverage. Oxfmt uses `@astrojs/compiler-rs` for Astro formatting.
Generated files, dependencies, and separate design mockups are excluded. Effect
diagnostics and the application anti-slop preset remain target application
conventions; the static website does not install Effect to satisfy them.

## Publication

Deploy `apps/website/dist/` on a static host with clean URL support: `/docs/introduction`
serves `docs/introduction.html`. Redirect trailing slashes to the same path without
the slash (preserving query strings), except for the root `/`. Serve `.md` files
as `text/markdown; charset=utf-8` and configure not-found handling to use `404.html`.
No host or production domain is selected by this source. Astro development
enforces slashless URLs. The build includes script-free HTML refresh/fallback
pages at old directory URLs and legacy routes, so existing links also work in
static preview and on hosts without redirect rules. Retain these files when
deploying; host-level HTTP redirects remain preferable where supported.

The public source is [urban/the-stack](https://github.com/urban/the-stack).
The application conventions described in the docs are distinct from this
website's publishing dependencies.
