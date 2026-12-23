---
name: Oxfmt
role: Write consistent formatting automatically as part of pnpm check.
resources:
  - label: Oxfmt guide
    href: https://oxc.rs/docs/guide/usage/formatter.html
  - label: Formatter configuration
    href: https://oxc.rs/docs/guide/usage/formatter/config.html
---

Share one configuration so contributors and agents produce the same diff. Run Oxfmt through `pnpm format` before [linting](/docs/references/technologies/oxlint) and again after automatic fixes.

Review the diff. Preserve unrelated edits and partial staging.
