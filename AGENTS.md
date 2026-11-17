# Agent instructions

## Validation

- Run `pnpm check` after completing code changes and before handing work back.
- Review its automatic edits, fix any failures, and rerun until it passes.
- Never bypass checks or commit hooks, weaken tests, or suppress diagnostics to obtain a passing result.

## Publishing

The site is static Astro. Preserve the no-client-script publishing contract. Source documentation lives under `apps/website/src/content`; technology metadata lives in each technology Markdown file's frontmatter.
