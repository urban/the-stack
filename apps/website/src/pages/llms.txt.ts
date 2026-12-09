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

> A principled blueprint for applications that people and agents can understand, compose, and change.

The Stack follows one responsibility model. Program against capability contracts, compose behavior through them, and select implementations at the application boundary. Preserve the ability to change while keeping behavior and guarantees verifiable.

## Architecture

- Define what a capability does, guarantees, and owns in product language before connecting its implementation. Include inputs, outcomes, expected failures, dependencies, and relevant ordering, acceptance, cancellation, and cleanup semantics.
- Keep deterministic decisions as plain functions with explicit inputs. Compose operational work with Effect and express coherent I/O capabilities as Effect service contracts.
- Prefer state machines for coordinated backend workflows with events, waits, approvals, parallel states, and recovery transitions. Keep sequential execution, local deadlines, and bounded retries in Effect. Assign each policy one owner at its declared scope. Use typed transitions or a reducer first; choose a library only when its benefits justify the dependency.
- Workflow machines use meaningful hierarchy to share lifecycle behavior or policy. Simple operations need no chart. Effect may safely retry the same semantic operation within its declared budget; the state machine decides recovery after the invocation ends. New invocations must not silently reset broader deadlines or multiply retry budgets.
- Use Effect UI and Effect UI Kit for frontend work. Define a schema-backed Model and typed Messages. Pure update chooses transitions and Commands, while pure view renders the Model and binds interactions to Messages. The runtime executes Commands through Effect services and delivers outcomes as Messages. Use kit primitives for suitable headless controls. Keep domain acceptance and optional backend workflow state behind their service contracts.
- Workflows depend on service contracts. The application host selects live providers through Layers, connects transport, and owns runtime startup, shutdown, and integration lifetime. Lower capabilities do not import higher workflows or presentation.
- Reuse backend behavior independently of UI. Reuse complete interactions through meaningful inputs, actions, projections, and outcomes; keep private actors and event sequences encapsulated.
- Give each authoritative fact, decision, and resource one owner. Distinguish drafts from accepted changes, dispatch from acknowledgment, and cancellation requests from completed cleanup. Associate results with their target and revision, and expose uncertainty with reconciliation where needed.
- Decode untrusted input with schemas. For an external protocol, derive clients, handler requirements, validation, and API references from one maintained schema-based definition where supported. Keep domain validity in its owning operation and plan compatibility for independently deployed consumers.
- Keep contract and testing entries safe through transitive imports. They must not initialize live providers or load native implementations. Production and tests explicitly supply implementations through the same supported contracts; fixtures never become a production fallback.

## Working on a change

Identify the existing contract, callers, authority, host wiring, and behavior checks. Distinguish an implementation change from a deliberate contract change. Within the authorized task, implement a runnable slice using the responsibility model above. Preserve product behavior and data during refactoring. A conflicting convention needs an explicit migration decision; do not silently introduce a competing architecture.

Reuse existing capabilities before adding another abstraction. A helper stays a function; a service owns a coherent operational capability. Package boundaries follow ownership, reuse, enforceable dependencies, and verification needs. Select providers and folder layouts that preserve these responsibility rules. Use strict TypeScript, Effect, and a pnpm monorepo with compatible type-aware Oxlint and Effect diagnostics; additional tooling must address a concrete gap.

## Evidence and the feedback loop

Test pure rules directly and workflows through their production contracts with controlled dependencies. Check behavioral compatibility across substitutable implementations, including relevant failures, ordering, cancellation, and cleanup. Retain real-provider and browser evidence for guarantees substitutes cannot prove. A shared contract change requires affected-consumer checks. Use Effect UI Story for state transitions, Scene for rendered interactions, and Play for runtime flows with controlled services. Build runtime evidence into operational capabilities with useful operation names, correlation, outcomes, and failure context; verify that it can be retrieved.

Give people and agents access to the same local evidence through human-readable views and structured queries. OpenTelemetry supports portable instrumentation and export; the host chooses collection, storage, and access tools. Follow an actual operation and expected failure, distinguish observations from explanations, and compare a fresh run after a change. Selecting an execution library or modeling technique alone does not configure observability.

Wait for explicit readiness or progress signals before advancing controlled time; a clock change does not prove I/O reached a milestone. Test late results after a target change, accepted writes with lost acknowledgments, and acknowledged cleanup before exclusive-resource replacement. Scope runtime evidence and retrieval to the intended project, user, and operation; exclude credentials and unnecessary personal content and respect host access and retention policies.

Prefer tsrs --noEmit --fast for every owned tsconfig and the Effect-patched Rust backend for type-aware linting, with TSRS_FAST=1 and an explicit supported --tsrs-lint version. Pin a published mutually supported toolchain and record any prerelease/version exception. Lint-selected type checking does not replace full-program checks.

Use focused checks during iteration, then pass the complete pnpm check before commits or handoffs. It runs pnpm format, pnpm lint, pnpm typecheck, and pnpm test in sequence. Formatting writes repairs; linting applies safe fixes and fails on unresolved issues. Review automatic edits, correct failures, and rerun the gate. Lefthook and CI run the same gate. Never bypass hooks, weaken checks, or suppress failures to obtain a passing result. Keep a trustworthy fresh full-run fallback when using task selection or caching.

Review independent understanding, actual reuse, bounded provider replacement, and time to trustworthy confidence. Passing types alone does not prove behavioral compatibility. More interfaces, packages, passing tests, or cache hits do not establish architectural success.

Before claiming improvement, compare a representative change at an equivalent confidence checkpoint. Include setup, diagnosis, corrections, review, and required integration evidence. Separate cold and warm runs, report sample counts and typical and defined slower-case times, and record consumer coverage, selected/executed/reused tasks, and extraction and maintenance costs. Choose targets after a baseline; the reservation example is illustrative and reports no measured speedup.

## Scope

This release publishes the approach and technology reference. Packaged setup, migration, update skills, application lint configurations, and a starter remain outside the release. Reading does not install enforcement or authorize project changes. For an adoption assessment, identify concrete gaps, compatibility constraints, and migration costs. For an authorized implementation, act within that scope and follow the agreed contracts and architecture. Verify exact releases and peer compatibility before adoption; this catalog is not a compatibility matrix.

${sections.join("\n\n")}

## Source

- [Public repository](https://github.com/urban/the-stack)

Documentation links are relative to this website’s root and point to the Markdown version of every documentation page, including individual technology references. Append .md to a documentation page URL to read its Markdown. Each documentation page also offers View as Markdown and Copy as Markdown.
`;
};
