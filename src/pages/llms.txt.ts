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

> Design local-first and distributed applications with strict TypeScript and Effect.

Read the project's instructions. Open only the pages relevant to the decision. Resolve links from the site root.

## Decide

1. Trace one user action. Separate specifications from implementations. State what success permits, who can confirm it, branded inputs, reachable failures, required services and data retained or disclosed.
2. Decide what works offline and what needs agreement. Combine independent contributions by stable identity. Coordinate exclusive decisions. Distinguish a local save from confirmed delivery.
3. Recommend the simplest design that preserves the promise. Explain the tradeoff, what would change your choice and a failure case that tests it. Respect existing decisions and flag material ambiguity.

## Build and verify

- Keep pure rules in functions. Use Schema at boundaries, named Effects for operations and host-owned Layers for providers and cleanup. Add a boundary only for a concrete need.
- Define retry, fallback, deadline and cancellation. A lost reply may hide a committed write. Reconcile before replay unless repeat safety is established. Test conflicts, duplicates, restart and older clients where applicable.
- Use Effect UI and Effect UI Kit for frontend work. Preserve drafts across stale replies. Check transitions, rendering and execution with Story, Scene and Play. Verify browser and provider guarantees separately.
- Prefer state machines for coordinated backend workflows. For human approval bind the exact proposal to the reviewer. Recheck permission and expiry at the writer. Verify the receipt after restart.
- Show the before and after, affected callers, checks and risks for human review. Use disposable data. Before migrating existing data, follow [Change stored data safely](/docs/concepts/application-composition.md#change-stored-data-safely).

## Project skills

Load the complete folder for the requested task. Start read-only. Reuse explicit approval for edits, installs and checks that write. Assessment and plan-only requests stop before changes.

- [stack-setup](https://github.com/urban/the-stack/tree/main/skills/stack-setup) builds the requested app in an empty directory.
- [stack-adopt](https://github.com/urban/the-stack/tree/main/skills/stack-adopt) migrates one verified behavior at a time.
- [stack-update](https://github.com/urban/the-stack/tree/main/skills/stack-update) reviews applicable standards and dependency compatibility.

Current standards ID ${revision}. Check the changelog and open exceptions. Verify the implementation even when IDs match. Use pnpm, Changesets and pnpm check. Review automatic fixes and never bypass checks.

${sections.join("\n\n")}

## Source

- [Guide and skills](https://github.com/urban/the-stack)
- [The Stack Mono](https://github.com/urban/the-stack-mono) is a local example. Its layout and product rules apply only to that case.
`;
};
