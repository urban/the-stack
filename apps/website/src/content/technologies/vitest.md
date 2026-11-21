---
name: Vitest
role: Check observable behavior with focused automated tests.
principles:
  - id: early-feedback
    reason: Focused tests give quick evidence about behavior types cannot prove.
  - id: explicit-behavior
    reason: Tests make expected outcomes and regression scenarios executable.
  - id: trustworthy-system
    reason: Failure and recovery tests establish the guarantees of each shipped capability.
resources:
  - label: Vitest getting started
    href: https://vitest.dev/guide/
    description: Learn assertions, test structure, and local execution.
  - label: Browser Mode
    href: https://vitest.dev/guide/browser/
    description: Learn how browser providers fit into Vitest’s testing workflow.
related:
  - effect-vitest
  - playwright
  - turborepo
catalog:
  order: 7
  slugs:
    - vitest
    - effect-vitest
    - playwright
  role: Behavior tests with Effect-aware fixtures; Browser Mode uses Playwright for browser checks.
---

Vitest supplies the target application test framework. Test pure decisions directly, then exercise malformed input, cancellation, exhausted retries, and resource cleanup alongside success. Verify observable guarantees. Browser Mode can run browser tests with a Playwright provider; Effect-aware helpers come from @effect/vitest.

<p class="note">This repository uses Vitest for tooling and static acceptance checks, and Playwright Test and axe for browser acceptance checks.</p>

## When to use it

**Start here.** Use Vitest for application behavior checks. Test pure rules directly and operational workflows through their supported service contracts. Supply controlled dependencies rather than mocking private modules.

**Adoption trigger.** Use it for repeatable evidence of capability guarantees. During adoption, migrate existing checks without losing their behavioral coverage.

**Cost to own.** Own runner configuration and reliable fixtures; correctness tests need not wait for project growth.

## Test supported guarantees

Consumer tests should use the same supported contracts as production, with explicit testing implementations for genuine external dependencies. Control progress, readiness, failures, completion ordering, and interruption where those behaviors matter. Keep testing imports independent of native or platform initialization, and never make fixtures a production fallback.

Retain real-provider and browser evidence for guarantees a substitute cannot establish. Shared contract scenarios can compare implementations, while focused tasks follow capability ownership and affected consumers. See [capability design in practice](/docs/concepts/capability-design/) for an example verification split.
