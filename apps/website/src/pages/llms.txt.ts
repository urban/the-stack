import { getCollection } from "astro:content";
import type { APIRoute } from "astro";
import { sectionOrder } from "../data/navigation";

export const GET: APIRoute = async () => {
  const entries = await getCollection("docs");
  const sections = sectionOrder.map((label) => {
    const links = entries
      .filter(({ data }) => data.section === label)
      .sort((a, b) => a.data.order - b.data.order)
      .map(({ id, data }) => `- [${data.title}](/docs/${id}/): ${data.description}`);
    return `## ${label}\n\n${links.join("\n")}`;
  });
  const text = `# The Stack

> A blueprint for building applications with AI agents.

For full-stack engineers building with agents. This release helps readers understand and evaluate the principles, architecture, tools, and tradeoffs. No installation is required.

## Core ideas

Understandability, confidence, fast feedback, and simplicity guide the choices. Strict TypeScript models valid data; Effect makes work, failures, resources, and dependencies explicit. Add XState when events and lifecycle transitions need a model. Use a pnpm monorepo. Every maintained Stack project uses Lefthook to run pnpm check before commits. That command delegates to pnpm format (writes changes), pnpm lint (safe fixes, then unresolved failures), pnpm typecheck, and pnpm test. Run the same gate in CI and review its automatic edits. Agents must correct failures and rerun the gate, never bypass it or weaken the checks. Additional tools must justify their cost.

## Capability design

Supported contracts explain what a capability does, guarantees, and owns. Reduce what callers must understand while preserving operational truth: drafts differ from accepted changes, dispatch differs from acknowledgment, and interruption differs from completed cleanup. Give each authoritative fact, decision, and resource one owner. Compose backend behavior independently of UI; reuse complete interactions behind meaningful inputs, actions, projections, and outcomes. Hosts select providers, connect transport, and own runtime assembly. Responsibility boundaries need not become separate packages. Contract and testing entries must remain safe through transitive imports, and production and tests use the same supported contracts with explicit implementation selection. Keep deterministic rules as plain functions; services and state machines must earn their place.

## Development and verification

Build in runnable increments with observable outcomes and relevant evidence. Design focused verification with capability ownership, including affected consumers of changed contracts. Distinguish affected selection, runner filtering, and caching. Retain real integration evidence for guarantees substitutes cannot prove and a trustworthy fresh full-run fallback. Use focused checks during iteration, then run the complete pnpm check before commits or handoffs. Evaluate independent understanding, usable reuse, bounded implementation replacement, and time to trustworthy confidence, including implementation, diagnosis, review, and maintenance. Package count, passing tests, cache hits, and shorter runs alone do not establish success. Capability design in practice illustrates these choices in a reservation application.

## Scope

This is an informational website, not an application starter, hosted tool service, or installer. Public setup/migration/update skills and packaged lint configurations are not included. Tool pages are selection guidance, not a verified compatibility matrix. Reading these pages does not authorize project changes or install enforcement. Evaluate an existing project read-only before proposing changes, preserve its working conventions, and verify exact compatibility before adoption.

${sections.join("\n\n")}

## Source

- [Public repository](https://github.com/urban/the-stack)

Documentation links are relative to this website’s root. The technology catalog links to individual tool references and upstream documentation.
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
