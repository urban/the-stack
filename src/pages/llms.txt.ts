import { sectionOrder } from "../data/content";

interface DocumentationPage {
  readonly title: string;
  readonly href: string;
  readonly description: string;
  readonly section: string;
}

export const agentOverview = (entries: ReadonlyArray<DocumentationPage>) => {
  const sections = [...sectionOrder, "Technology references"].map((label) => {
    const links = entries
      .filter(({ section }) => section === label)
      .map(({ title, href, description }) => `- [${title}](${href}.md): ${description}`);
    return `## ${label}\n\n${links.join("\n")}`;
  });
  return `# The Stack

> One Effect-first path to understandable, verifiable local-first applications.

## Architecture

- Define what each capability does, guarantees, and owns. Keep deterministic decisions pure; use Effect services for coherent operational dependencies and Schema for boundary decoding.
- Use apps/web for Effect UI, apps/server for the local Node backend, and apps/cli for the terminal interface. Shared operations, capability contracts, controlled testing implementations, and browser-safe transport exports start in packages/core. SQLite implementations and migrations live in packages/db-sqlite.
- Web calls internal Effect RPC; server handlers and CLI invoke the same core operations. Core never imports hosts, SQLite implementations, or presentation. Only host assembly selects providers. Keep contract, protocol, and testing imports safe through transitive dependencies.
- Distinguish capability contracts from internal RPC and versioned public HTTP contracts. Adapters establish caller context and map protocols; domain operations enforce authorization, validity, and authoritative acceptance.
- Hosts supply Layers and own application, workspace/session, invocation, and operation scopes. Complete migrations before accepting work. Borrowers do not close longer-lived services; replacement waits for completed cleanup.
- Use Effect UI and Effect UI Kit for frontend work. Model/Messages and pure update/view own interaction; Commands execute Effects. Query owns cached backend reads. Keep private controllers encapsulated and carry target/revision identity through asynchronous results.
- Prefer state machines for coordinated backend workflows. Use typed transitions or a reducer first. Effect owns bounded execution; workflow transitions own recovery and broader deadlines. Reconcile uncertain writes before repetition. Persistence and restart ownership are additional requirements for durable work.
- Evolve core modules into further packages for actual ownership, dependency, reuse, or verification needs. Remove displaced wiring and guidance. Use Effect-native facilities before adding dependencies.

## Development and evidence

Identify existing contracts, callers, authority, host wiring, and required evidence before a change. Preserve behavior and data through runnable slices. A contract change requires affected-consumer checks.

Use the Effect UI workbench to reproduce and review UI changes. Share the case URL, steps, expected behavior, and verification evidence. [Notes workbench example](/docs/concepts/effect-ui-integration#set-up-a-workbench) · [Handoff and verification](/docs/concepts/effect-ui-integration#hand-off-and-verify-workbench-changes)

Use Vitest and Effect-aware helpers. Use Story for transitions, Scene for rendered interactions, Play for composed runtime behavior, and Playwright-backed browser checks for browser guarantees. Keep real SQLite and process evidence alongside controlled consumer tests. Use schema-derived Arbitrary for useful invariant checks. Evaluate probabilistic providers against explicit quality cases.

Instrument named operations and failures with Effect spans, logs, and metrics. Export OTLP to Maple Local; give people and agents access to the same evidence through its dashboard and structured queries. Scope access and retention, exclude secrets, and verify retrieval on a real operation and expected failure.

Run focused checks during iteration and the full pnpm check before commits/handoffs. It runs format, lint, typecheck, and test in sequence. Use Oxfmt, type-aware Oxlint with supported TSRS/Effect diagnostics, canonical anti-slop rules, and Lefthook/CI. Review automatic repairs, correct failures, and never bypass gates or weaken checks. Preserve full-tsconfig coverage and a fresh full-run fallback.

## Documentation and reference status

This site owns policy and rationale. The separate the-stack-mono reference is forthcoming and will own runnable code, configuration, dependency pins, setup, canonical tools/anti-slop, and verification. Follow its readiness criteria before claiming it works. Current public scope does not include an installed starter or automatic project setup.

The six main pages below provide the reading path. Technology entries specify assigned roles; verify exact peer/runtime compatibility and module stability when adopting them. Keep the supported TSRS prerelease/version exception explicit while needed. Public HTTP, MCP, Python models, synchronization, cloud execution, durable jobs, and generalized worker pools are reference extensions.

${sections.join("\n\n")}

## Source

- [Public repository](https://github.com/urban/the-stack)

The reading path links to each page's Markdown version, including individual technology references. Append .md to a documentation page URL to read its Markdown. Each documentation page also offers View as Markdown and Copy as Markdown.
`;
};
