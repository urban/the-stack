# the-stack

## 0.3.0

### Minor Changes

- 4926085: Require Maple Local for backend development checks. Verify raw OTLP export and retrieve both a successful operation and an expected failure, including span relationships and exclusion of sensitive values.
- 58224c6: Keep a shallow Effect checkout for agents during setup, adoption and updates. A full stack-update upgrades dependencies across the workspace and reports any versions held back.
- 4a4088b: Require agents changing Effect UI behavior to reproduce the interaction in DevTools and report Messages, Model transitions, Command outcomes and the visible result.
- 178d693: Make setup, adoption and update skills block implementation handoff when applicable evidence is missing. Keep assessments read-only and skip runtime tools for static pages and pure libraries.
- b27ac8f: Standardize TypeScript package publishing. Use `tsc -b` with project references for ESM and declarations, keep TSRS for type checking, and verify packed artifacts outside the workspace.

### Patch Changes

- fb3d993: Update the site to Effect 4.2.2 and preserve the article path and line number when Markdown parsing fails.
- 09e2483: Start with the consuming package’s installed Effect guidance, examples and source. Use matching upstream tests when needed and report what verified the API choice.
- ec0b926: Use the verified Effect 4.2.2 packages from Mono in the standalone setup defaults.
- 8d534b4: Teach setup, adoption and update agents to compare existing guarantees with the failures a test can expose before adding or retiring it.

## 0.2.0

### Minor Changes

- 8d91ca2: Use the guide and skills to decide what works offline, which changes need agreement and how to verify recovery across clients. The shorter agent guide points to focused references. Mono remains a worked example.

  For design questions, stack-setup gives a brief recommendation, tradeoff and failure test. Ask for an implementation plan to see files, dependencies and commands.

  Stack adoption and update reviews now lead with the decision and its evidence. Ask for a plan when you need migration or upgrade steps, verification and rollback.

  New workspaces follow Effect's release model. Changesets excludes private packages by default. Keep existing release policies when adopting or updating a project.

- b70cd9a: Explore The Stack’s design principles and three skills on the homepage. Copy a prompt to discuss The Stack with your agent or add the guide to your project instructions.
- a050640: Make independently reviewable specifications and branded domain values core standards across the guide and all three skills. Add execution policies and a walkthrough of human approval through Effect Cluster.
- dea1660: Show how Notes protects browser drafts, handles uncertain writes and recovers an approved rename after a restart without adding a duplicate history event. Add checks for import boundaries, lint rules, startup, migration recovery and trace retrieval to the guide and all three project skills.

### Patch Changes

- 51c27be: Copy as Markdown now rejects empty, oversized and unexpected responses. A stalled download can be retried. If a clipboard write times out, the page asks you to check the clipboard before copying manually.
- 4a32534: Show when to change a default for transport, playback or tracing. Shorten the agent guide and technology references, and collect the Notes walkthroughs in the Mono case study.
- 9683e86: Show The Stack’s release version beside the GitHub link in the site footer.
- 4f275bf: Track website and skill releases with Changesets while keeping the Stack standards history separate.
- e9e66ce: Link to The Stack Mono from the homepage, guide, and skills. Follow the Notes quick start, try a conflicting rename, and inspect the code and tests behind it.
- 9b51da9: Use Effect Schema to check documentation metadata and standards history. The technology catalog now links to the code that validates and renders this site.
- 2dcb492: The stack-setup skill now disables Oxlint warnings for unstable and experimental Effect APIs in new projects and uses `@effect/vitest` for tests that run Effect programs.
- 3871f38: Reject malformed UTF-8 before recording a standards revision or publishing an article. The error names the affected source file.
- d1caedb: Reject malformed reference links and conflicting article URLs before publishing. Pull requests now check that every previously published standards revision is still present in order.
- 58c8d02: Copy as Markdown now verifies that the download matches the article and revision on screen. A mismatch leaves the clipboard untouched and keeps the manual link available.
- 0e6c6e4: Distinguish durability, offline use and shared decisions. Clarify when a retry is safe and how to check each independent risk. Align the website and agent guide around four design decisions.

  The stack-setup skill now asks for a concrete check for each distinct risk in a design.
