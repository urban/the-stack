# Versioning The Stack

The website, guide, and skills share the version in [package.json](../package.json).
The `the-stack` package stays private to prevent accidental publication to npm.

1. Run `pnpm changeset` for a change that belongs in the release notes. Choose a patch
   for a fix, a minor version for a new feature, or a major version for a breaking
   change. Describe the impact on readers or skill users and commit the generated
   Markdown file with the change.
2. Run `pnpm changeset status --verbose` to preview the next version and pending entries.
3. When preparing a release, run `pnpm changeset version`. Review the updated
   `package.json`, generated `CHANGELOG.md`, and removal of the consumed entries.
   Run `pnpm install --frozen-lockfile` and `pnpm check` before committing the release.

Versioning leaves commits, tags, and publication to the maintainer. The
[standards history](../standards.json) follows the documentation sources separately.
