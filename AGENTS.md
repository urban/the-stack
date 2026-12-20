# Working on The Stack

This repository builds a static documentation site and distributes three standalone agent
skills. Use the root pnpm package for development. The application layouts described in the
guide are examples for readers. Keep the site build and skills independent of sibling checkouts.

## Keep specifications reviewable

Separate specifications from implementations in guidance, examples and skill instructions. Start with the public declarations, branded values, typed failures, required services and behavioral examples. For a change, show the before and after, affected readers and callers, data retained or disclosed, execution policy and checks. Highlight any implementation risks that require human review. Keep optional agent workflows independent of the static site's runtime.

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
  tests together. Refresh the bundled setup defaults only from a reviewed export.
- Keep local planning files in `specs/` and evaluation runs in `evals/stack-setup/runs/`
  out of Git and published assets.

## Preserve static publishing

Effect UI renders HTML at build time. Keep reading and navigation usable without JavaScript.
Only documentation pages may load the small script that copies Markdown to the clipboard
and reports success or failure. Do not add any other client-side behavior or scripts to
the published site.

## Validate changes

- Run `pnpm check` after completing changes and before handing work back.
- Review its automatic edits, fix any failures, and rerun until it passes.
- Never bypass checks or commit hooks, weaken tests, or suppress diagnostics to obtain a passing result.
