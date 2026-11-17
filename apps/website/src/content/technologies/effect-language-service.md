---
name: "@effect/language-service"
role: Provide Effect-aware editor feedback for earlier TypeScript workflows.
principles:
  - id: early-feedback
    reason: Explains Effect mistakes and offers refactors while code is being authored.
resources:
  - label: Plugin setup and compatibility guidance
    href: https://github.com/Effect-TS/language-service
    description: Learn editor configuration and when to use the tsgo implementation instead.
  - label: Diagnostic implementations
    href: https://github.com/Effect-TS/language-service/tree/main/packages/language-service/src/diagnostics
    description: Explore the checks supplied by the plugin.
related:
  - effect-tsgo
  - effect
  - typescript
---

The original TypeScript language-service plugin supplies Effect refactors and diagnostics. It is documented here as an alternative for compatible earlier compiler versions, not an additional plugin required alongside the TypeScript 7 tooling.

<p class="note">Upstream directs TypeScript 7 and newer users to @effect/tsgo. Do not assume an editor plugin automatically participates in command-line type checking.</p>

## When to use it

**Start here.** Use only for compatible earlier TypeScript projects that need its editor feedback; do not duplicate diagnostics already supplied by @effect/tsgo.

**Adoption trigger.** Add it to a compatible earlier TypeScript project when Effect-specific editor diagnostics or refactors resolve concrete authoring needs.

**Cost to own.** Own editor setup and separate command-line coverage; use the supported alternative for newer compilers.
