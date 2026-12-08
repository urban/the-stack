---
title: Getting started
description: Apply one development path from a capability contract to a verified change.
section: Start here
order: 1
---

Start with one product outcome. The Stack gives people and agents the same path: describe the capability, implement behind its contract, compose through explicit dependencies, and verify the promised behavior.

## Read in this order

1. **[Values and principles](/docs/concepts/values-and-principles):** understand what the architecture protects as the product changes.
2. **[Application composition](/docs/concepts/application-composition):** follow the responsibility and dependency rules.
3. **[Capability design in practice](/docs/concepts/capability-design):** see the same reservation operation reused across interfaces and storage implementations.
4. **[Package boundaries in practice](/docs/concepts/transcription-monorepo).** See how workspace boundaries keep core behavior reusable and providers replaceable.
5. **[Automated checks](/docs/concepts/automated-checks):** connect guarantees to executable evidence.
6. **[Technology catalog](/docs/references/technologies):** use the selected tools in their assigned roles and check release compatibility.

## Give your agent a focused task

Supply the [agent overview](/llms.txt), the desired product outcome, and the relevant project instructions. Ask the agent to identify the existing capability contract, its callers, ownership, host wiring, and behavior checks. Expand the investigation when the change crosses those boundaries.

For an adoption assessment, compare the project with this responsibility model and identify concrete gaps and migration costs. During an authorized implementation, follow the existing supported contracts and apply the agreed architecture. A missing required convention is a gap to resolve; preserve product behavior and data while making the migration explicit.

## Implement one runnable slice

1. **Describe the contract.** State what the capability does, guarantees, and owns. Include expected failures and the lifecycle distinctions its callers need.
2. **Implement the behavior.** Keep deterministic rules as plain functions. Compose operational work with Effect service contracts. Use [Effect UI and Effect UI Kit](/docs/concepts/effect-ui-integration) for frontend work. Prefer a state machine when a backend lifecycle coordinates events, waits, approvals, or parallel states.
3. **Assemble at the host.** Supply live providers through Layers at the application boundary. Keep platform setup out of contracts and reusable workflows.
4. **Verify through the contract.** Supply controlled dependencies, test relevant success and failure behavior, and retain integration evidence for real-provider guarantees. Check affected consumers when the agreement changes.
5. **Demonstrate and hand off.** Keep the application runnable, show the expected outcome, inspect automatic repairs, and pass the complete `pnpm check`.

A private implementation change should stay behind its supported boundary. A contract change should identify its consequences for callers. New packages and tools need a concrete responsibility or verification reason; they do not substitute for capability design.

## Observe one operation locally

Include a way for people and agents to inspect the running slice:

1. Follow a named operation and its timing in a human-readable view.
2. Exercise an expected failure and find the step that failed.
3. Retrieve the same operation’s structured evidence through a CLI or query API, then compare a fresh run after a change.

OpenTelemetry supports portable instrumentation and export; the host selects the backend and access interface. Verify [useful retrieval](/docs/concepts/automated-checks#make-runtime-evidence-part-of-the-capability), rather than assuming that installing a tracing library provides it.

## Review the result

Can a caller use the capability without learning provider internals? Can another interface reuse the behavior? Can an implementation change preserve the contract and its checks? Is the evidence sufficient for the guarantees being claimed?

The [reservation example](/docs/concepts/capability-design) makes those questions concrete. Judge progress by understandable behavior and time to trustworthy confidence, including diagnosis and review corrections.

Verify current releases and compatibility before installation. This release explains the conventions; packaged setup and migration workflows remain outside its scope. Use the [glossary](/docs/references/glossary) for terms and the [FAQ](/docs/references/faq) for adoption questions.
