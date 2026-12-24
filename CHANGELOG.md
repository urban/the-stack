# the-stack

## 0.2.0

### Minor Changes

- 8d91ca2: Use the guide and skills to decide what works offline, which changes need agreement and how to verify recovery across clients. The shorter agent guide points to focused references. Mono remains a worked example.

  For design questions, stack-setup gives a brief recommendation, tradeoff and failure test. Ask for an implementation plan to see files, dependencies and commands.

  Stack adoption and update reviews now lead with the decision and its evidence. Ask for a plan when you need migration or upgrade steps, verification and rollback.

  New workspaces follow Effect's release model. Changesets excludes private packages by default. Keep existing release policies when adopting or updating a project.

- a050640: Make independently reviewable specifications and branded domain values core standards across the guide and all three skills. Add execution policies and a walkthrough of human approval through Effect Cluster.
- dea1660: Show how Notes protects browser drafts, handles uncertain writes and recovers an approved rename after a restart without adding a duplicate history event. Add checks for import boundaries, lint rules, startup, migration recovery and trace retrieval to the guide and all three project skills.

### Patch Changes

- 4a32534: Show when to change a default for transport, playback or tracing. Shorten the agent guide and technology references, and collect the Notes walkthroughs in the Mono case study.
- 9683e86: Show The Stack’s release version beside the GitHub link in the site footer.
- 4f275bf: Track website and skill releases with Changesets while keeping the Stack standards history separate.
- e9e66ce: Link to The Stack Mono from the homepage, guide, and skills. Follow the Notes quick start, try a conflicting rename, and inspect the code and tests behind it.
- 9b51da9: Use Effect Schema to check documentation metadata and standards history. The technology catalog now links to the code that validates and renders this site.
- 2dcb492: The stack-setup skill now disables Oxlint warnings for unstable and experimental Effect APIs in new projects and uses `@effect/vitest` for tests that run Effect programs.
- 0e6c6e4: Distinguish durability, offline use and shared decisions. Clarify when a retry is safe and how to check each independent risk. Align the website and agent guide around four design decisions.

  The stack-setup skill now asks for a concrete check for each distinct risk in a design.
