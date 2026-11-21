---
name: "@effect/vitest"
role: Test Effect programs with Effect-aware context and resource handling.
principles:
  - id: early-feedback
    reason: Controlled time and test services make focused feedback practical and repeatable.
  - id: contracts
    reason: Tests substitute dependencies through the same supported service contracts production callers use.
  - id: trustworthy-system
    reason: Controlled time and scoped tests make recovery and resource guarantees verifiable.
resources:
  - label: Effect Vitest package guide
    href: https://github.com/Effect-TS/effect/tree/main/packages/vitest
    description: Check installation, peer dependencies, and the package’s purpose.
  - label: Effect-aware testing reference
    href: https://effect.website/docs/v4/api/vitest
    description: Explore scoped tests, test services, and shared layers.
  - label: Vitest foundations
    href: https://vitest.dev/guide/
    description: Understand the underlying test runner before adding Effect helpers.
related:
  - effect
  - vitest
  - xstate-effect
---

The integration adds Effect-aware test helpers to Vitest. Use test services and controlled clocks to exercise timeouts and exhausted retry budgets without real delays. Use scoped tests to verify cleanup on success, failure, and cancellation. Test dependencies through explicit service boundaries.

<p class="note">Resolve @effect/vitest with the selected Effect and Vitest releases; its major alone is not a compatibility guarantee. Inspect exact peer ranges and use matching examples. Prefer controlled TestClock deadlines and scoped cleanup checks.</p>

## When to use it

**Start here.** Test pure functions with ordinary Vitest assertions. Use Effect-aware helpers for service provision, controlled time, and scoped resource behavior in operational tests.

**Adoption trigger.** Add @effect/vitest when tests need controlled Effect time, service substitution, shared Layers, or scoped cleanup and hand-written harnesses obscure those guarantees.

**Cost to own.** Verify compatible peers and test success, failure, and interruption through owned resources.

Supply controlled implementations through the production service contract. Exercise readiness, progress, failures, completion order, and cleanup acknowledgment when consumers depend on them. A write accepted before interruption must remain distinguishable from a rejected write. These tests verify consumer behavior; retain integration evidence for actual process cleanup, device release, and provider acceptance guarantees. See [automated checks and feedback](/docs/concepts/automated-checks/).
