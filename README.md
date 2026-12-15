# The Stack

An Effect-first blueprint for building local-first applications with agents.
This repository builds the public documentation site. It explains the
architecture, technology choices, and development practices, and publishes
Markdown versions of the docs and an agent-readable index at `/llms.txt`.

## Project skills

Follow [Using the skills](src/content/docs/skills.md#load-a-skill) to check out a specific commit and load a skill in Codex, or give your agent the absolute path to one of these entrypoints in a trusted checkout.

- [stack-setup](skills/stack-setup/SKILL.md) builds and verifies a new application from your requirements.
- [stack-adopt](skills/stack-adopt/SKILL.md) assesses an existing project and migrates approved steps.
- [stack-update](skills/stack-update/SKILL.md) reviews standards and dependencies against the [Stack changelog](https://the-stack.urbanfaubion.com/docs/references/changelog.md) and verifies approved updates.

Keep the selected folder intact outside the target project. For an agent with a skills directory, copy the complete folder there. Start read-only. Before modifications, require explicit approval covering the scope. Reuse approval already given. Each workflow uses the [Agents guide](https://the-stack.urbanfaubion.com/llms.txt) independently.

For setup, open an empty target directory and describe what users should be able to do, which interfaces they need and what must survive a restart. For example, ask `$stack-setup` to build a notes app with create, list and rename in both the browser and CLI. Expect working behavior, tests and run commands. Ask for a plan only to keep the directory unchanged, or a scaffold only to defer product behavior. No website installation or Mono checkout is required.

## Reference implementation

The runnable notes example lives in the private `the-stack-mono` pnpm workspace.
The Effect UI browser app (`apps/web`) calls a local Node RPC server
(`apps/server`). The server and Effect CLI (`apps/cli`) use the same domain
operations (`packages/core`) and can share a SQLite database (`packages/db-sqlite`).
Both Node hosts use shared runtime assembly in `packages/host`.
The example demonstrates typed revision conflicts, preserved drafts, and local
tracing with Effect's OTLP exporter.

The reference repository holds the application code, setup, exact dependency
pins, and verification. In that checkout, follow its README to install
dependencies and Chromium, then use `pnpm dev` to open the notes app, `pnpm notes`
for CLI commands, and `pnpm check` to verify the workspace. Its tests cover
shared operations, real SQLite and RPC/CLI integration, telemetry, and browser
behavior.

The reference's type-aware Oxlint config extends `@cloudflare/oxlint-config`
and the recommended Effect preset. Cloudflare and the Vite team maintain the
shared preset, which replaced the reference's vendored `tools/anti-slop` plugin.
See the [shared preset](https://github.com/cloudflare/oxlint-config) and the
[upstream anti-slop guidance](https://github.com/dmmulroy/anti-slop#readme).

## Website development

Use Node **26.13.0** from [`.node-version`](.node-version) and pnpm **12.18.0**
from [`package.json`](package.json).

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm dev
```

Open the local URL printed by Vite, normally `http://localhost:4321`.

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

Browser acceptance checks use Playwright and axe. To build the site and run the
browser suite after installing Chromium, use:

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

`pnpm test` builds the site, runs the Vitest checks with `pnpm test:static`, and
runs the Playwright suite. The generated-file tests in `tests/website.test.ts`
check metadata, internal links and fragments, documentation navigation, and
rendered Markdown directives and catalog content without launching a browser.
The client-script check permits only the docs Markdown clipboard control and
rejects scripts on other pages. Both suites discover pages from the production
build through `tests/site.ts`.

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
the local notes example, Effect UI, and checks/feedback. The catalog, changelog and glossary
are references. `src/data/redirects.ts` maps retired pages to their canonical owner;
HTML aliases are script-free redirects and Markdown aliases reuse the canonical
rendering. Aliases stay out of navigation and the agent overview. Preserve and
verify these mappings when consolidating content.

## Website linting and type checking

The website's [Oxlint config](oxlint.config.ts) extends the recommended Effect
preset and sets its own TypeScript and Effect safety rules. `pnpm lint` uses the
Effect-patched Rust tsrs backend for type-aware rules and compiler diagnostics.
Errors such as floating Effects, unsafe error or context casts, and missing
requirements block the gate. Effect idiom and migration warnings are advisory.

`pnpm typecheck` runs `tsrs --noEmit --fast` against the root `tsconfig.json`,
which covers the website, tests, and tooling with strict settings.
`tests/tsrs.test.ts` verifies that the configured Rust backend rejects mistakes,
accepts corrections, and covers website and test files outside a lint selection.

The versions pinned in [`package.json`](package.json) are `@effect/tsgo`
**0.74.2**, tsrs **7.1.0-beta.tsrs6**, and Oxlint **1.95.0**. The tsrs prerelease
matches the Effect wrapper's compatibility requirements. Keep those pins in
sync when upgrading. TypeScript **7.0.2** supports editor and API tooling. See the
[TSRS reference](src/content/technologies/tsrs.md). Generated files, dependencies,
and separate design mockups are excluded from formatting and linting.

## Standards history

The [changelog](/src/content/docs/references/changelog.md) appears at
`/docs/references/changelog` and `/docs/references/changelog.md`. Installed skills
can follow `/llms.txt` for the latest ID and Markdown link without replacing their
files. Each entry lists the topics added, changed or removed. Links resolve to
current guidance. Compare the implementation with that guidance even if the ID
matches. An older skill restricted to package upgrades may need an explicit
request to review the standards too.

Lefthook runs `pnpm standards:sync` after checks stage automatic fixes. It reads
the Git index and stages the generated `standards.json` only when a revision is
needed. Stage the intended docs and guide changes first. If a rebase or external
editor misses the hook, preserve the accepted branch's history and run the same
command with the intended sources staged. Inspect the staged result. To revert
a rule, revert the source and retain the history so the return gets its own ID.
Keep published entries intact when resolving conflicts.

Each ID hashes the previous ID and the changed source digests, including Markdown
frontmatter and the Agents guide source. Wording and formatting edits can count.
Layout, application code, installed skills and dependency releases outside these
sources are not tracked. This records source revisions, including intermediate
commits, without claiming deployment dates or reconstructing past releases.
Local builds preview pending changes in memory. CI and Vercel builds reject stale
history. For other static hosts run `CI=true pnpm build` before deploying.
Builds need neither Git history nor a network service to construct the changelog.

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

### Refresh setup defaults

The [bundled snapshot](skills/stack-setup/assets/defaults/versions.json) makes setup independent of access to The Stack Mono. Mono owns the defaults. Keep TypeScript sources as plain text in the skill to avoid loading their tooling dependencies in the site.

From a clean, reviewed Mono revision, run `pnpm test:defaults`, then `pnpm export:defaults ../stack-defaults` to a new directory. Review the seven exported files, revision and compatibility changes together. In that export compute `cat LICENSE changeset.json oxfmt.ts oxlint.ts tsconfig.json versions.json vitest.ts | shasum -a 256`. Replace the skill's snapshot from the export, appending `.txt` to TypeScript filenames only. Update the digest in `tests/skills.test.ts` from that independent export and run `pnpm check` here. Never edit policy in the snapshot.

See [the setup evaluations](evals/stack-setup/README.md) to compare independent application builds against the same requirements.
