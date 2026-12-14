---
name: stack-setup
description: Create and verify a new TypeScript and Effect workspace. Use when starting a CLI or web app with The Stack in an empty directory or previewing its setup.
---

# Set up a project

For a preview, leave the target unchanged. Resolve bundled files relative to this SKILL.md. Keep this folder outside the destination.

## Choose the starting point

1. Read the [Agents guide](https://the-stack.urbanfaubion.com/llms.txt) and the linked technology and verification guidance. Resolve site-relative paths against the website. A local build of the same guide and articles is fine. If required guidance is unavailable or conflicts with the bundled baseline, limit work to a preview and identify what must be resolved.
2. Read the destination's instructions and inspect its real path, hidden entries and Git state. Preserve existing agent metadata. If it contains a project, stop before writes or installs and recommend an adoption assessment. Never delete files to pass this check.
3. Identify the application name, first interface and storage requirements. Choose a CLI, a CLI with a SQLite connection check, or a browser app. For a combined app, choose the first host from the requirements. After setup, continue any authorized feature, server, RPC or storage work using the local-first example. Treat a passing scaffold as evidence for the baseline only.
4. Use a POSIX shell with Node 26.13.0 or newer and pnpm capable of running the pinned release. Use the preview to inspect [the baseline](assets/baseline.json). The pins describe a tested combination, not a claim about the latest releases. Call out the TSRS prerelease and unstable Effect APIs. Check the target's constraints before installing. Do not silently change versions or apply another project's exceptions.

## Preview and apply

From the intended project directory, set `SETUP` to the absolute path of the bundled [setup script](scripts/setup.mjs). Run one preview, substituting the requested lowercase project name.

```sh
node "$SETUP" --name notes --host cli
node "$SETUP" --name notes --host cli --sqlite
node "$SETUP" --name notes --host web
```

Report the destination, files, selected dependencies, TSRS exception and verification commands. With authorization for that setup, repeat the selected command with `--apply`. This creates files, installs dependencies, checks the frozen lockfile, runs the root checks and smoke-tests the CLI or builds the web app. Review automatic edits. Do not approve optional dependency-provided skills.

If setup stops, inspect the partial output and report the failed phase. Resolve the cause and resume the failed command and remaining checks in place. Never rerun generation over partial work, delete an existing directory, or report partial success as verified.

## Hand off

- Confirm `pnpm dev` prints Ready or serves a page displaying Ready. The optional SQLite check runs a query in memory. It does not persist application data.
- Setup leaves Git hooks untouched. Install hooks only when authorized and `git rev-parse --show-toplevel` matches the target's real path. Check `git config --get core.hooksPath` and existing hooks first. If there is no custom path or conflict, run `pnpm exec lefthook install`. Otherwise explain what remains. Use `pnpm check` in the project's CI. Do not replace existing hooks, initialize a remote, or publish.
- Report the project layout, selected pins, lockfile, commands and results, warnings, remaining integration work and first product behavior to implement. Verify any requested feature separately from the baseline.
