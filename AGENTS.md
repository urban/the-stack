# Working on The Stack

This repository builds a static documentation site and distributes three standalone agent
skills. Use the root pnpm package for development. The application layouts described in the
guide are examples for readers. Keep the site build and skills independent of sibling checkouts.

Require [evidence for the changed action](src/content/docs/concepts/automated-checks.md#require-evidence-for-the-changed-action).
For changes to the site's copy interaction, inspect Messages, Model changes and Commands
in development with Effect UI DevTools. Verify the published clipboard behavior separately.
The static site has no backend operations and needs no Maple installation.

Apply the [editorial test](STRATEGY.md#editorial-test) to changes in the guide, agent
overview and skills. Use the [paired prompts](evals/stack-setup/README.md#evaluate-design-decisions)
to check whether a recommendation follows the requirement.

When a guarantee changes, [reassess the affected tests](src/content/docs/concepts/automated-checks.md#when-can-a-test-be-retired). Identify which caller-visible failure each surviving check catches.

## Effect

When writing Effect code, inspect [the local Effect checkout](.agents/context/repos/effect/)
for idiomatic usage, tests, module structure and API design. Treat
[Effect’s LLMS.md](.agents/context/repos/effect/LLMS.md) as authoritative for Effect patterns.
Run `pnpm context:effect` from the root to create or refresh the shallow checkout.

Upstream can be ahead of the installed release. For API availability and behavior, start with
`node_modules/effect/AGENTS.md` and follow the
[installed package guidance](src/content/technologies/effect.md#check-the-installed-version).

## Keep specifications reviewable

Separate specifications from implementations in guidance, examples and skill instructions. Start with the public declarations, branded values, typed failures, required services and behavioral examples. For a change, show the before and after, affected readers and callers, data retained or disclosed, execution policy and checks. Highlight any implementation risks that require human review. Keep optional agent workflows independent of the static site's runtime.

## Keep worked examples self-contained

Follow one action from declaration to observable result. Keep the examples and standalone
skills aligned with the published guide. Explain the decision and expected evidence here.
Example applications consume The Stack. Keep their links, commands, file paths and
compatibility checks out of the guide, skills, evaluations and release process. Label
example policy and include only requested capabilities.

- Check that Schema validates distinct brands at the boundary and accepted values
  round-trip through the wire and storage. Keep incomplete drafts editable.
- Separate interaction and client declarations from handlers and transport. Check both
  drafts, target, revision, pending attempt and acknowledged values. A lost reply needs
  reconciliation. Distinguish Workbench fixtures from real browser and provider evidence.
- Check resolved workspace imports and patched lint diagnostics on allowed and forbidden
  examples. Distinguish maintained hooks from new setup where installation needs approval.
- Review configuration, CLI results and diagnostics, migration history before and after
  upgrade, readiness, concurrency, deadlines and cleanup. Verify trace export and Maple
  retrieval separately. Use disposable data.
- Keep Cluster optional. Bind human review to one exact proposal. Separate trusted decision
  and delivery from agent tools. Require permission and expiry checks at the writer and
  a receipt committed with the change and history. Check rollback and restart after commit.

## Edit the source

- Edit articles in `src/content/docs/`. Keep technology metadata and catalog membership in
  the frontmatter of `src/content/technologies/*.md`. Never edit generated files in `dist/`.
- Keep the HTML article, its Markdown version, navigation, and `/llms.txt` consistent.
  When moving a page, preserve existing links through `src/data/redirects.ts`.
- Preserve published entries in `standards.json`. Lefthook runs `pnpm standards:sync`
  against staged articles, technology pages, and `src/pages/llms.txt.ts` before commit.
  If the hook misses a change, stage the intended sources, run `pnpm standards:sync`,
  and review the staged diff.
- For changes that belong in release notes, add a [changeset](.changeset/README.md)
  for `the-stack` and preview it with `pnpm changeset status --verbose`. Only run
  `pnpm changeset version` when asked to prepare a release.
- Keep each skill in `skills/` usable on its own. Update its instructions, assets, and
  tests together. Maintain the [setup defaults](skills/stack-setup/assets/defaults) here.
  [Test the bundle](README.md#maintain-setup-defaults) in a disposable consumer when it changes.
- Keep local planning files in `specs/` and evaluation runs in `evals/stack-setup/runs/`
  out of Git and published assets.

## Preserve static publishing

Effect UI renders HTML at build time. Keep reading and navigation usable without JavaScript.
Only documentation pages may load the small script that copies Markdown to the clipboard
and reports success or failure. Do not add any other client-side behavior or scripts to
the published site.

## Validate changes

- Changes to `main` require a pull request and the GitHub Actions `check` job.
  Preserve partial staging. Never bypass protection, force-push or delete `main`.
  Changes to remote settings need separate explicit authorization.
- Unstable and experimental Effect APIs are allowed. Keep both API usage rules
  disabled in Oxlint. Fix all reported Effect warnings and lint errors.
- Use `it.effect` from `@effect/vitest` for tests that run Effect programs. Let the
  runner manage their scope.
- Run `pnpm check` after completing changes and before handing work back.
  Review its automatic edits, fix any failures, and rerun until it passes.
- Never bypass checks or commit hooks, weaken tests, or suppress diagnostics to obtain a passing result.
