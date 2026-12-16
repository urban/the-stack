import { sectionOrder } from "../data/content";

interface DocumentationPage {
  readonly title: string;
  readonly href: string;
  readonly description: string;
  readonly section: string;
}

export const agentOverview = (
  entries: ReadonlyArray<DocumentationPage>,
  revision: string | undefined,
) => {
  const sections = [...sectionOrder, "Technology references"].map((label) => {
    const links = entries
      .filter(({ section }) => section === label)
      .map(({ title, href, description }) => `- [${title}](${href}.md): ${description}`);
    return `## ${label}\n\n${links.join("\n")}`;
  });
  return `# The Stack

> One Effect-first path to understandable, verifiable local-first applications.

[The Stack Mono](https://github.com/urban/the-stack-mono) is the public reference implementation. Its Notes app shares core operations and SQLite storage across a browser and a CLI. The skills work independently without a Mono checkout.

## Project skills

Load the complete folder for the requested task. Read its SKILL.md and the target repository instructions. Start read-only. Require explicit approval covering the scope before any edits, installs or checks that write. Reuse existing approval. Assessment, preview and plan-only requests stop before changes. For ordinary feature development, follow the architecture and checks below.

- [stack-setup](https://github.com/urban/the-stack/tree/main/skills/stack-setup) builds and verifies the requested application in an empty directory. Plan-only stays read-only. Scaffold-only defers features.
- [stack-adopt](https://github.com/urban/the-stack/tree/main/skills/stack-adopt) assesses an existing project and migrates approved steps while preserving behavior and data.
- [stack-update](https://github.com/urban/the-stack/tree/main/skills/stack-update) reviews standards and dependencies, plans changes and verifies approved steps. Respect narrower requests.

Current standards ID ${revision}. Read the Stack changelog under References below. For updates, compare newer entries and unresolved exceptions with the project. Even with a matching ID, audit current principles, architecture, tooling, checks and dependency compatibility in scope. Without a known ID review all applicable guidance. No local record is required. Cite project evidence, risks, verification and rollback before changes. Leave installed skills alone.

## Architecture

Start from the product requirements. Follow [the workspace decisions](/docs/concepts/local-first-application#choose-workspaces-from-requirements) for each interface, operation, provider and check. Include only responsibilities the product needs. A pure CLI or browser tool can stay in one app. Durable local records add core and db-sqlite. Browser access to Node services adds server and RPC. When server and CLI share providers, use packages/host for their Node-only configuration, SQLite and telemetry Layers.

- Define what each capability does, guarantees, and owns. Keep deterministic decisions pure; use Effect services for coherent operational dependencies and Schema for boundary decoding.
- Use apps/web for Effect UI, apps/server for the local Node backend, and apps/cli for Effect CLI. Shared operations, capability contracts, controlled testing implementations, and browser-safe transport exports start in packages/core. SQLite implementations and migrations live in packages/db-sqlite.
- For backend operations, the browser calls internal Effect RPC. Server handlers and CLI invoke the same core operations. Core never imports hosts, SQLite implementations, or presentation. Only host assembly selects providers. Keep contract, protocol, and testing imports safe through transitive dependencies.
- Give each distinct domain intent a named, independently callable Effect with the narrowest accurate input, success, error and service requirements. Prefer separate capability methods and internal RPC operations when guarantees, requirements or failures differ. Compose shared validation, audit and transaction logic. Keep tagged unions for UI messages, state transitions, events and queued, synchronized or replayed commands. Dispatch commands to named operations. For shared behavior, trace each CLI command and RPC handler to the same named core operation. Check that RPC schemas expose only reachable failures. All notes operations can fail on storage. Only create and rename can reject an invalid title. Only rename and requested delete can report a missing note or revision conflict.
- Distinguish capability contracts from internal RPC and versioned public HTTP contracts. Adapters establish caller context and map protocols; domain operations enforce authorization, validity, and authoritative acceptance.
- Hosts supply Layers and own application, workspace/session, invocation, and operation scopes. Complete migrations before accepting work. Borrowers do not close longer-lived services; replacement waits for completed cleanup.
- Every SQLite provider uses Effect SQL Migrator.fromRecord with append-only numbered migrations. Await SqliteMigrator.run before exposing the store. Test fresh initialization, seeded upgrade preserving data and events, reopen without replay and failure blocking readiness. Existing data and PRAGMA user_version histories need an explicitly approved migration, verified backup and tested recovery.
- For equivalent notes requirements follow [the notes contract](/docs/concepts/local-first-application#implement-the-notes-contract). Share named core operations, require 1–120 UTF-16 code units after trimming and allow internal newlines, enforce revisions and commit each write with its note_events row. Test conflict and rollback. Add delete only on request.
- Use Effect UI and Effect UI Kit for frontend work. Model/Messages and pure update/view own interaction; Commands execute Effects. Query owns cached backend reads. Keep private controllers encapsulated and carry target/revision identity through asynchronous results.
- Prefer state machines for coordinated backend workflows. Use typed transitions or a reducer first. Effect owns bounded execution; workflow transitions own recovery and broader deadlines. Reconcile uncertain writes before repetition. Persistence and restart ownership are additional requirements for durable work.
- Evolve core modules into further packages for actual ownership, dependency, reuse, or verification needs. Remove displaced wiring and guidance. Use Effect-native facilities before adding dependencies.

## Development and evidence

Identify existing contracts, callers, authority, host wiring, and required evidence before a change. Preserve behavior and data through runnable slices. A contract change requires affected-consumer checks.

For setup and in-scope upgrades, use the [pnpm selection and ownership rules](/docs/references/technologies/pnpm). Choose the newest eligible stable pnpm and direct dependencies from dated registry evidence. Enforce release age without exclusions, engines, peers and Effect backend support. Document any required TSRS exception. Verify the exact manager and frozen lockfile. Mono supplies a tested baseline. Match its shared notes dependency map for equivalent requirements.

All Stack applications use the default pnpm catalog for exact external pins, catalog: in consuming manifests and workspace:* for internal links. Declare runtime dependencies where imported, local tools, tests and needed peers where consumed, and shared tools at root. Include @changesets/cli in root devDependencies and configure Changesets for private SemVer and package changelogs. Keep releases separate from setup and the Stack standards changelog.

Use the Effect UI workbench to reproduce and review UI changes. Share the case URL, steps, expected behavior, and verification evidence. [Notes workbench example](/docs/concepts/effect-ui-integration#set-up-a-workbench) · [Handoff and verification](/docs/concepts/effect-ui-integration#hand-off-and-verify-workbench-changes)

Use Vitest and Effect-aware helpers. Use Story for transitions, Scene for rendered interactions, Play for composed runtime behavior, and Playwright-backed browser checks for browser guarantees. Keep real SQLite and process evidence alongside controlled consumer tests. Use schema-derived Arbitrary for useful invariant checks. Evaluate probabilistic providers against explicit quality cases.

Instrument backend operations and failures with Effect spans. Each Node host owns scoped OTLP trace export and shutdown flush. Use Maple Local and give people and agents access to the same evidence through its dashboard and structured queries. Scope access and retention, exclude secrets, and verify retrieval on a real operation and expected failure.

Run focused checks during iteration and the full pnpm check before commits/handoffs. It runs format, lint, typecheck, and test in sequence. Use Oxfmt, type-aware Oxlint with supported TSRS/Effect diagnostics, the Cloudflare Oxlint preset and explicit safety rules, and Lefthook/CI. Review automatic repairs, correct failures, and never bypass gates or weaken checks. Preserve full-tsconfig coverage and a fresh full-run fallback.

## Documentation and reference implementation

Use this guide for architectural decisions. For a working example, follow [Mono's quick start](https://github.com/urban/the-stack-mono#quick-start), [reproduce a rename conflict](https://github.com/urban/the-stack-mono#try-a-conflict), and inspect the [verification steps](https://github.com/urban/the-stack-mono#verify-the-implementation). Check the target project's own requirements before adopting the example's layout or dependencies.

The pages below provide the reading path. Technology entries specify assigned roles; verify exact peer/runtime compatibility and module stability when adopting them. Keep the supported TSRS prerelease/version exception explicit while needed. Public HTTP, MCP, Python models, synchronization, cloud execution, durable jobs, and generalized worker pools are reference extensions.

${sections.join("\n\n")}

## Source

- [The Stack documentation and skills](https://github.com/urban/the-stack)
- [The Stack Mono application and tests](https://github.com/urban/the-stack-mono)

The reading path links to each page's Markdown version, including individual technology references. Append .md to a documentation page URL to read its Markdown. Each documentation page also offers View as Markdown and Copy as Markdown.
`;
};
