---
name: anti-slop
role: Background on preventing recurring mistakes in agent-written code.
resources:
  - label: Shared Oxlint preset
    href: https://github.com/cloudflare/oxlint-config
  - label: Original rules and vendoring guide
    href: https://github.com/dmmulroy/anti-slop
---

Use the [shared Oxlint policy](/docs/references/technologies/oxlint) for new projects. The original anti-slop rules can help explain a check in an older project.

Before retiring a local rule, test a violation and its correction under the new configuration. Include test overrides. Retain protections that catch distinct failures.
