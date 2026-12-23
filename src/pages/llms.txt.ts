import { sectionOrder } from "../data/content";

interface DocumentationPage {
  readonly title: string;
  readonly href: string;
  readonly section: string;
}

export const agentOverview = (
  entries: ReadonlyArray<DocumentationPage>,
  revision: string | undefined,
) => {
  const sections = [...sectionOrder, "Technology references"].map((label) => {
    const links = entries
      .filter(({ section }) => section === label)
      .map(({ title, href }) => `- [${title}](${href}.md)`);
    return `## ${label}\n\n${links.join("\n")}`;
  });
  return `# The Stack

Read project instructions. Open only relevant pages from the site root. Keep advice brief. Flag missing evidence.

## Decide

1. What can the user rely on? Separate specifications from implementations.
2. Who owns the behavior, data and resources? Decide what works offline and what needs agreement.
3. What is the simplest design that keeps the promise? Explain the tradeoff and what would change your choice.
4. Which failure would prove it wrong? Give one test and the expected result.

## When making changes

Use strict TypeScript, Effect, pnpm workspaces and Changesets. Run pnpm check before handoff. Review automatic fixes. Never bypass checks.

Keep assessments and plans read-only. Require explicit approval for edits, installs and checks that write. Reuse it within scope. Use disposable test data. Get separate migration approval and follow [Change stored data safely](/docs/concepts/application-composition.md#change-stored-data-safely).

A lost reply can hide a committed write. Reconcile before retrying unless replay is safe.

## Project skills

- [stack-setup](https://github.com/urban/the-stack/tree/main/skills/stack-setup) builds in an empty directory.
- [stack-adopt](https://github.com/urban/the-stack/tree/main/skills/stack-adopt) migrates one behavior.
- [stack-update](https://github.com/urban/the-stack/tree/main/skills/stack-update) reviews standards and dependencies.

Current standards ID ${revision}. Check implementation and open exceptions even when IDs match.

${sections.join("\n\n")}

## Source

- [Guide and skills](https://github.com/urban/the-stack)
- [The Stack Mono](https://github.com/urban/the-stack-mono) illustrates one local design.
`;
};
