# Agent instructions

## Validation

- Run `pnpm check` after completing code changes and before handing work back.
- Review its automatic edits, fix any failures, and rerun until it passes.
- Never bypass checks or commit hooks, weaken tests, or suppress diagnostics to obtain a passing result.

## Publishing

Effect UI renders the site to static HTML at build time. Preserve the no-client-script publishing contract, with one exception: documentation pages may load the small script used only to copy their Markdown to the clipboard and report copy success or failure. This exception does not authorize any other client-side behavior or scripts. Source documentation lives under `apps/website/src/content`; technology metadata lives in each technology Markdown file's frontmatter.
