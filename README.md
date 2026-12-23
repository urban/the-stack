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
- [stack-update](skills/stack-update/SKILL.md) checks standards and dependencies.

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

### Effect warnings

`pnpm lint` prints the patched linter's diagnostics and applies fixes. After formatting,
`pnpm lint:warnings` checks the final source without writing. It compares each Effect API
notice with [the inventory](effect-warnings.txt) by file, rule, qualified API and trimmed
source line. Line numbers can shift. Repeated uses count separately. Any other Effect
warning fails the check.

Fix new warnings in source. Remove the corresponding row when you resolve a warning.
If you edit a line that retains the same API use, review the change and update only the
source text in its row. The check rejects stale rows and increases for any file, rule
and API compared with local `HEAD` or the pull request's base commit. Run `pnpm check`
again before committing. Never regenerate the inventory to accept new warnings.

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
