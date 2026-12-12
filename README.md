# The Stack

An Effect-first blueprint for building local-first applications with agents.
This repository owns the documentation website: architectural policy, rationale,
technology roles, and the agent-readable overview at `/llms.txt`.

The separate **`the-stack-mono` reference implementation is forthcoming**. It owns
working code, dependency pins, setup, configuration, canonical `tools/anti-slop`,
and verification. Its standard layout uses `apps/web`, `apps/server`, `apps/cli`,
`packages/core`, and `packages/db-sqlite`. Do not describe it as runnable until a
clean checkout can install, pass its gate, run the notes application, and expose
useful runtime evidence. There is no public implementation link yet.

## Development

Use Node **26.13.0** from `.node-version` and pnpm **12.18.0** from `packageManager`.
These are the selected build tools, not a claim that they are the latest releases.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm dev
```

Open the local URL printed by Vite, normally `http://localhost:4321`.

### Inspect the Markdown copy action

1. In Chromium 159 (the version installed by the repository’s Playwright command),
   open `http://localhost:4321/docs/introduction` and click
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
pnpm format        # write formatting fixes
pnpm lint          # safe type-aware lint fixes and TypeScript compiler diagnostics
pnpm typecheck     # Rust fast-mode checks for the website, tests, and tooling
pnpm test          # build, tooling/static acceptance tests, and browser tests
pnpm check         # format -> lint -> typecheck -> test
pnpm build         # static output in dist/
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
and rendered Markdown directives and catalog content without launching a browser. The client-script
check permits only the docs Markdown clipboard control and rejects scripts on
other pages. Both website suites discover pages from the production build through
`tests/site.ts`. The browser suite also captures screenshots for manual review.

## Authoring

The website is a single package at the repository root. Effect UI renders its pages to
static HTML, and Vite compiles the external styles and serves the local development site.

- `src/content/docs/` holds documentation in Markdown.
- `src/content/technologies/` holds tool metadata in frontmatter and narratives in Markdown.
- `src/data/` loads and validates the content and builds the documentation navigation.
- `src/layouts/` and `src/components/` contain the Effect UI views.
- `src/site.ts` defines the website's generated files, including the Markdown routes and agent overview.
- `public/` holds assets that Vite copies into the build output.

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

The main reading path has six pages: introduction, principles, architecture,
the local notes example, Effect UI, and checks/feedback. The catalog and glossary
are references. `src/data/redirects.ts` maps retired pages to their canonical owner;
HTML aliases are script-free redirects and Markdown aliases reuse the canonical
rendering. Aliases stay out of navigation and the agent overview. Preserve and
verify these mappings when consolidating content.

Oxlint uses the Effect-patched Rust tsrs backend for type-aware rules and
compiler diagnostics. `pnpm lint` selects it explicitly with
`TSRS_FAST=1 effect-tsgo --tsrs-lint=7.1.0-beta.tsrs6 oxlint --type-aware`.
The recommended Effect preset and safety overrides enforce floating Effects,
unsafe error/context casts, lost Promise work, and missing requirements.
Correctness errors block the gate; Effect idiom/migration warnings stay advisory.
Existing TypeScript rules retain their error severities.

`pnpm typecheck` runs `tsrs --noEmit --fast` against the root `tsconfig.json`,
which covers the website, tests, and tooling with strict settings.
`tests/tsrs.test.ts` verifies that the configured Rust backend rejects mistakes,
accepts corrections, and covers website and test files outside a lint selection.

The temporary prerelease/version exception selects `@effect/tsgo` **0.74.2**,
tsrs **7.1.0-beta.tsrs6**, and Oxlint **1.95.0**, the newest published mutually
supported combination checked December 8, 2026. The wrapper does not support
tsrs **7.1.0-rc.2** or Oxlint **1.97.0** yet. Revisit these pins when its published
support table advances. TypeScript **7.0.2** stays for editor/API tooling;
the normal gate uses Rust and has no `oxlint-tsgolint` dependency. See the
[TSRS reference](src/content/technologies/tsrs.md). Generated files, dependencies, and separate
design mockups are excluded from formatting and linting.

## Publication

Vercel builds from the repository root and serves `dist/`, using the rules in
`vercel.json`. On another static host, deploy `dist/` with clean URL support. For
example, `/docs/introduction`
serves `docs/introduction.html`. Redirect trailing slashes to the same path without
the slash (preserving query strings), except for the root `/`. Serve `.md` files
as `text/markdown; charset=utf-8` and configure not-found handling to use `404.html`.
Slashless URLs work in local development and production preview. The build
includes a script-free HTML redirect at `docs.html` for `/docs`, which also works
on static hosts without redirect rules.

The public source is [urban/the-stack](https://github.com/urban/the-stack).
The application conventions described in the docs are distinct from this
website's publishing dependencies.
