# The Stack

## Vision

The Stack helps people and coding agents make and verify design decisions in TypeScript and Effect applications, from local tools to distributed services.

### Explain what changes the answer

Start with what a user can rely on. Recommend a default, explain why it fits and name the condition that would change the choice. Prefer the simplest design that preserves the promise. Decide separately what works offline and what needs agreement across machines.

### Share conventions across the workspace

Follow Effect’s monorepo model. Share tooling and checks at the root. Give packages clear responsibilities and coordinate releases for packages that must move together. Let product needs determine which packages and processes exist. The Notes case study shows how a change in write authority affects the design.

### Give each rule one home

Put what to do and why in the guide. Explain how when the code leaves a consequential step unclear. Skills direct agents to the relevant rule when they need it. Keep the main reading path short enough to follow a decision from requirement to evidence.

### Keep examples downstream

The Stack owns its guidance, skills, setup defaults and evaluation fixtures. A worked example must explain the decision and how to check it on the page. An application can adopt those choices and link back to the guide. Moving, changing or retiring that application must leave the guide, setup and verification usable without a coordinated release.

### Scope

Accept changes that help a reader choose or verify a design. Resist proposals that turn an example into a general requirement, repeat policy across skills or add detail readers can readily find in code.

### Editorial test

**If we changed the application or one important requirement, would this guidance help us recognize when to make a different decision?**

Try both cases. Name the fact that changes the choice and a failure that would expose a mistake in each case. If the rule holds either way, explain what it protects. Keep product details in the case study and tool procedures in their references.
