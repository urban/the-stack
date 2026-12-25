import { sectionOrder } from "../data/content";
import type { ArticleHref } from "../data/routes";
import type { RevisionId } from "../data/standards";

interface DocumentationPage {
  readonly title: string;
  readonly href: ArticleHref;
  readonly section: string;
}

export const agentOverview = (entries: ReadonlyArray<DocumentationPage>, revision: RevisionId) => {
  const sections = [...sectionOrder, "Technology references"].map((label) => {
    const links = entries.flatMap(({ section, title, href }) =>
      section === label ? [`- [${title}](${href}.md)`] : [],
    );
    return `## ${label}\n\n${links.join("\n")}`;
  });
  return `# The Stack

Follow project instructions. Read selectively. Lead with the decision. Aim for a few sentences. Flag missing evidence.

## Decide

1. Define the promise. What can users rely on? Separate specifications from implementations.
2. Identify the owner. Who confirms success? Distinguish what must survive restart, what works offline and what needs agreement.
3. Choose the simplest design. Why this one? Say what would change your choice. Prefer verifiable, reversible designs. Break ties with project conventions.
4. Verify the result. What would disprove the promise? Give the smallest set of checks covering distinct risks, with expected results. [Reassess tests](/docs/concepts/automated-checks.md#when-can-a-test-be-retired) when guarantees change.

## Changes

Use strict TypeScript, Effect, pnpm workspaces and Changesets. Follow the [package build standard](/docs/references/technologies/typescript.md#publish-typescript-packages) when publishing TypeScript packages. Run pnpm check before handoff. Review fixes. Never bypass checks.

Use \`.agents/context/repos/effect/LLMS.md\` for Effect patterns. Check unfamiliar APIs against the [installed Effect source and tests](/docs/references/technologies/effect.md#check-the-installed-version).

Build [feedback checks](/docs/concepts/automated-checks.md#require-evidence-for-the-changed-action) into pnpm check and CI. Retrieve successful and failed backend traces locally. Inspect Effect UI changes in DevTools. Report evidence from the changed action. Missing evidence blocks completion.

Keep assessments and plans read-only. Require explicit approval for edits, installs and checks that write. Reuse it within scope. Use disposable data. Require separate migration approval. Follow [Change stored data safely](/docs/concepts/application-composition.md#change-stored-data-safely).

Lost reply? Reconcile before retrying unless replay is safe.

## Skills

- [stack-setup](https://github.com/urban/the-stack/tree/main/skills/stack-setup) scaffolds empty directories.
- [stack-adopt](https://github.com/urban/the-stack/tree/main/skills/stack-adopt) migrates one behavior.
- [stack-update](https://github.com/urban/the-stack/tree/main/skills/stack-update) reviews standards, upgrades dependencies and refreshes the Effect checkout.

Current standards ID ${revision}. Verify implementation and exceptions even when IDs match.

${sections.join("\n\n")}

## Source

- [Repository](https://github.com/urban/the-stack) shows [how this site uses The Stack](/docs/references/technologies.md#how-this-site-uses-the-stack).
- [The Stack Mono](https://github.com/urban/the-stack-mono) is one example.
`;
};
