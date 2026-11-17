---
name: Playwright
role: Exercise user-visible behavior in real browsers.
principles:
  - id: early-feedback
    reason: Browser checks expose integration and interaction problems before release.
  - id: shared-understanding
    reason: User-visible acceptance scenarios connect product expectations to executable checks.
resources:
  - label: Playwright introduction
    href: https://playwright.dev/docs/intro
    description: Learn browser tooling and distinguish Playwright Test from library usage.
  - label: Testing best practices
    href: https://playwright.dev/docs/best-practices
    description: Focus on user-visible behavior, isolation, and resilient checks.
  - label: Vitest Browser Mode
    href: https://vitest.dev/guide/browser/
    description: Follow the provider-based path used by the target stack.
related:
  - vitest
---

Playwright supplies browser automation for the target testing setup, including Vitest’s Playwright provider. Use real interactions to check behavior that unit tests cannot establish, such as navigation, focus, and responsive layout. Playwright Test is a separate runner; adopting the provider does not require a second runner.

## When to use it

**Start here.** Use unit tests for pure decisions and server tests for server contracts. Keep adequate existing browser automation.

**Adoption trigger.** Add real-browser checks when navigation, focus, layout, or browser APIs determine correctness. Use the Vitest provider first; add another runner for demonstrated gaps.

**Cost to own.** Own browser binaries, CI setup, isolation, and flake diagnosis; review visual results.
