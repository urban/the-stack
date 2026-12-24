# The Stack

The Stack helps people and coding agents make design decisions in TypeScript and Effect applications. Start with one action. Define the promise. Identify the owner. Choose the simplest design. Verify the result.

[Read the guide](https://the-stack.urbanfaubion.com/docs/introduction) ·
[Values and principles](https://the-stack.urbanfaubion.com/docs/concepts/values-and-principles) ·
[Agents guide](https://the-stack.urbanfaubion.com/llms.txt)

A field inspector can save a report offline. Claiming an exclusive assignment requires agreement. [Local and distributed work](https://the-stack.urbanfaubion.com/docs/concepts/local-and-distributed) shows how those decisions affect storage, retries and the interface.

For a working local example, [run The Stack Mono](https://github.com/urban/the-stack-mono#quick-start) and [follow one edit](https://the-stack.urbanfaubion.com/docs/concepts/local-first-application) through the browser, CLI and database.

## Try it on your project

Give your coding agent one action to review. No installation is required.

> Read https://the-stack.urbanfaubion.com/llms.txt and this project's instructions.
> Trace one save. What survives a restart? What happens if the reply is lost?
> Recommend the smallest improvement, explain what would change your choice and show how to check each distinct risk. Leave files unchanged.

## Choose a skill

- [stack-setup](skills/stack-setup/SKILL.md) builds an app in an empty directory.
- [stack-adopt](skills/stack-adopt/SKILL.md) migrates one behavior at a time.
- [stack-update](skills/stack-update/SKILL.md) reviews standards and updates workspace dependencies.

Follow [Using the skills](https://the-stack.urbanfaubion.com/docs/skills#load-a-skill) to load a complete folder from a trusted revision. Each skill starts read-only.

## Review a guide change

Use the [project vision](STRATEGY.md#vision) and its [editorial test](STRATEGY.md#editorial-test). Try the [paired design prompts](evals/stack-setup/README.md#evaluate-design-decisions) before and after a revision.

## Run the website locally

This repository contains the [guide source](src/content), the [skills](skills), and the
static site that publishes the guide. You can build the site and use all three skills
without cloning The Stack Mono.

Use [Node 26.13.0](.node-version) and [pnpm 12.29.0](package.json) from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL Vite prints, usually `http://localhost:4321`. To run the full checks,
install Chromium once with `pnpm exec playwright install chromium`, then run `pnpm check`.
It applies formatting and lint fixes, checks types, builds the site, and runs the tests.

### Local Effect reference

Run `pnpm context:effect` to clone or refresh the latest Effect source, tests and
`LLMS.md` in `.agents/context/repos/effect/`. The checkout is shallow and ignored by Git.
The site builds without it. Use [the installed package](src/content/technologies/effect.md#check-the-installed-version)
to confirm which APIs are available.

### How this site applies The Stack

Markdown is the source of truth. The [route checks](src/data/routes.ts) give each article
one URL for HTML and a companion Markdown file. They reject duplicate owners and preserve
redirects. The same checks run against staged sources when recording standards. CI also
compares the proposed history with the pull request's base commit. A valid new history
cannot replace revisions that readers already use.

Both the Git recorder and Vite reject malformed UTF-8 before recording or publishing
standards. [Effect Schema](src/data/content.ts) checks content before rendering. The build shares
one [Effect UI render](src/site.ts) per article across outputs. Development requests get
fresh renders. Highlighting runs at most four code blocks at a time per article. A failed
block stops publication and identifies the article.

#### Deliberate exceptions

- **Static delivery.** Native links and navigation work without JavaScript. Development
  mounts Effect UI with DevTools. A [Chromium check](src/serving.test.ts) follows the copy
  Command in the inspector and checks each Model change with a disposable clipboard.
  Published docs load only the [clipboard module](src/components/copy-markdown.js).
  Both hosts share transitions, command eligibility, messages and transport. The browser
  checks the response directly to avoid shipping a schema library for one button.
  Revisit this choice if the site gains another client interaction.
- **Clipboard limits.** One attempt has ten seconds for the read and write. It accepts a
  complete UTF-8 Markdown or plain-text response with an article heading, up to 256 KiB.
  The page carries the SHA-256 checksum of its generated Markdown. The browser compares
  the full response with that checksum before writing, so a different article or revision
  fails even if the headings match. Refresh the page after a deployment if the versions
  differ. Tests check every article against its checksum and size budget. A failed read allows a retry.
  Browsers cannot cancel an issued clipboard write, so an uncertain result blocks a second
  write. The manual link stays available.
- **Browser checks.** Vitest Browser Mode uses Chromium through Playwright for the copy
  interaction. A separate Playwright suite navigates the built site from outside the test
  runner. It checks HTTP responses, keyboard access, multiple viewports, real clipboard
  permissions and a browser context with JavaScript disabled. Keep that suite while these
  checks need control of the entire page.
- **Compiler prerelease.** `@effect/tsgo` 0.74.2 lists only prerelease TSRS backends.
  We pin its newest supported one, `7.1.0-beta.tsrs6`, with Oxlint 1.95.0 and TypeScript
  7.0.2. At each upgrade, check the wrapper's supported versions, prefer a supported
  stable backend and rerun the [diagnostic fixtures](tests/tsrs.test.ts) for source and tests.
- **Existing release and hook policy.** This private package versions the website, guide
  and skills together for release notes. The maintained checkout installs its approved
  Lefthook hook during setup. New workspaces follow the [installation policy](src/content/technologies/lefthook.md).

### Effect warnings

`pnpm lint` prints the patched linter's diagnostics and applies fixes. After formatting,
`pnpm lint:warnings` checks the final source without writing. Oxlint allows unstable and
experimental Effect APIs without warning. All reported Effect warnings and lint errors
fail the check.

Use `it.effect` from `@effect/vitest` for tests that run Effect programs. The runner
provides a fresh scope for each test and closes it when the test finishes.

## Versioning

The website, guide, and skills share one version. [Changesets](.changeset/README.md)
collects release notes for `the-stack`. The [Stack changelog](https://the-stack.urbanfaubion.com/docs/references/changelog)
tracks revisions to the standards independently of releases.

## Acknowledgments

- [Joel Hooks' Rat Stack](https://github.com/joelhooks/rat-stack) helped shape the advice
  on tracing operations during development.
- [Dillon Mulroy's anti-slop](https://github.com/dmmulroy/anti-slop) informed the use of
  lint rules to catch recurring mistakes in agent-written code.
- [Matt Pocock's skills](https://github.com/mattpocock/skills) inspired the focus on
  one task per skill.

## License

The [MIT License](LICENSE) covers the original website code, guide, diagrams, examples,
and agent skills.

The bundled fonts retain their SIL Open Font License 1.1 notices for
[Inter](public/fonts/inter-OFL.txt), [IBM Plex Mono](public/fonts/ibm-plex-mono-OFL.txt),
and [Source Serif 4](public/fonts/source-serif-4-OFL.txt).
