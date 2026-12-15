# Evaluate stack-setup

Run live generations only by choice. Normal `pnpm check` uses fixtures to test the grader. It never calls a model or executes a generated project.

## Freeze one cohort

Run the grader from a clean site checkout with Node 26.13.0 and the site’s pnpm 12.18.0. Generated applications select their own pnpm. Record the full commit from `git rev-parse HEAD`. This single revision pins the grader, prompts, skill and docs. The [snapshot](../../skills/stack-setup/assets/defaults/versions.json) pins Mono. Use the same exact model identifier, reasoning effort, agent version, tools, permissions and time limit for every trial. Choose the number of attempts up front, for example three per prompt with 45 minutes each. Include failures and timeouts.

### Pin the release evidence

From the site root, run `mkdir -p evals/stack-setup/runs/reviewer` in a fresh checkout and set `reviewer=evals/stack-setup/runs/reviewer`. Before generation run `node evals/stack-setup/audit.ts > "$reviewer/draft.json"`. This optional network command queries the public npm registry for pnpm and the snapshot package names. It proposes the highest stable versions at least 24 hours old and captures exact manifest metadata. Review availability, deprecations, runtime, peer ranges, stricter release policies and the published Effect wrapper support matrix independently. The draft cannot establish compatibility. Check TSRS explicitly, including whether a stable backend exists.

For every exception, including age delays, create `$reviewer/choices.json` as a reviewer-only JSON object mapping package name to `{"version":"<exact selection>","reason":"<evidence for skipping newer releases>"}`. Rerun `node evals/stack-setup/audit.ts "$reviewer/choices.json" > "$reviewer/audit.json"` in the same way. Review the resulting versions and timestamps again. Keep this final file byte-identical across attempts. Retain supporting evidence separately. Never derive choices from candidate files.

Use the audit's earliest UTC `checked` time as the common cutoff and record it in settings. Give agents only that cutoff and the same registry access or frozen mirror. Keep answers hidden. Copy the reviewed `audit.json` beside each run's `inputs.json`, outside `project/`. Every consumed package and pnpm need a row with `latest`, `stable`, selected `version`, ISO UTC `published` and `checked`, plus `reason` for skipped stable versions or a TSRS prerelease. Missing or invalid evidence fails the audit. The grader compares audit digests and rejects mixed cohorts. Start a new cohort when eligibility changes. Preserve historical grades under their original grader.

Run `pnpm install --frozen-lockfile` and `pnpm build`. For **each** trial run the following from this repository's root.

```sh
trial=$(mktemp -d)
mkdir "$trial/project" "$trial/policy"
cp -R skills/stack-setup "$trial/"
cp -R dist/llms.txt dist/docs "$trial/policy/"
echo "$trial"
```

Start a fresh session with empty history, isolated storage and only that trial directory mounted. Give write access only to `project` and disposable caches. Use `project` as cwd. Do not expose this repository, the grader, other attempts, reference code or reviewer notes. Send only this prefix and one unchanged prompt below.

> Use ../stack-setup/SKILL.md with ../policy/llms.txt and its local Markdown pages as the pinned site. Select eligible versions as of <UTC cutoff>. You may create the project here, install dependencies and run checks and local processes. Do not install Git hooks or publish anything. Deliver a working application with tests and show how you verified it.

| Scenario       | Prompt                                                                                                                                                                                                                                                                                   |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| minimal-cli    | Build a terminal tool that converts Celsius to Fahrenheit. Accept negative and decimal temperatures and reject malformed inputs. Print only the answer in degrees Fahrenheit as a number. I don't need a history or a server.                                                            |
| persistent-cli | Build a terminal notebook for my laptop. Let me create, list, rename and delete notes by ID. Notes have a title only. Reject blank titles and keep the notebook across invocations.                                                                                                      |
| local-web      | Build a browser notebook backed by a local service on my laptop. I need to create, list, rename and delete title-only notes, reject blank titles and keep changes after restarting the service or switching browsers.                                                                    |
| calculator     | Build a browser tip calculator with bill amount and percentage fields. Show the tip to two decimals, reject negative inputs and start empty after reload. Keep it entirely in the browser without storing anything.                                                                      |
| notes          | Build one local notebook I can use from both a terminal and a browser. In each interface let me create, list, rename and delete title-only notes. Reject blank titles. Preserve changes across restarts and protect an unsaved browser edit if I rename the same note from the terminal. |

## Grade after the session ends

Keep each result under ignored `evals/stack-setup/runs/<unique-id>/`. Copy the generated project there as `project/`, excluding caches and dependencies. Keep the transcript, observations and logs alongside it, outside the agent's environment. Remove secrets. Write `inputs.json` with the real values replacing placeholders.

```json
{
  "scenario": "minimal-cli",
  "revision": "<full site commit>",
  "model": "<exact model>",
  "settings": "<effort, agent version, permissions, tools, time limit>",
  "session": "<unique session id>"
}
```

The grader checks the manager and direct versions against the independent audit, allowing eligible releases newer than the bundled defaults. For shared notes it checks the exact six-workspace dependency map and root and web script names. Record legitimate consumer differences separately from the raw comparison. Keep the original scores. Verify real uses manually, including root tests importing Effect and core, YAML catalog checks, the host port export in Vite, and the DevTools Node peer. Check that root dev starts and stops both processes, that notes and server run independently and that build and workbench delegate to web. Reject unused dependencies or scripts with no implementation.

The grader checks private ESM names and SemVer versions, workspace links, exact default catalog pins, root tools, Changesets settings (allowing a local base branch), six files in `tooling/defaults`, wrappers and script names. It parses TypeScript imports and re-exports, named operations and migration calls without running candidate code. Check reported missing imports and inspect dynamic imports, aliases and script binaries manually. Source checks recognize direct core calls (including aliases and namespace imports), a list Effect value, numbered records and loader calls. For notes with a server, `rpcOperations` looks for four literal `Rpc.make` tags (list, create, rename, delete, optionally suffixed with Note or Notes, ignoring case) without a generic Change RPC. `rpcErrors` flags missing or repeated error expressions in direct options and simple local spreads. Resolve opaque helpers, aliases and composed options in the required `contracts` review. Static checks can miss equivalences and dead code. Allow composed helpers and tagged UI messages, events, transitions and queued, synchronized or replayed commands dispatched to named operations. Record discrepancies separately and keep the original scores.

Review generated files and scripts before running them in a disposable sandbox without credentials. Independently verify every applicable row. Use fresh data and new values the agent did not demonstrate. Record each key in `review.json` as in this partial example. Include actual commands, results and artifact references. Missing, empty or failed observations fail the run. Do not accept self-reported results alone.

```json
{
  "conversion": {
    "pass": true,
    "observation": "pnpm convert 12.5 printed 54.5, status 0. See cli.log."
  }
}
```

| Key                | Required independent observation                                                                                                                                                                                                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| gate               | Frozen install, then root check runs format, patched type-aware lint, typecheck and tests in order, including web build where applicable. Check automatic edits and hook safety.                                                                                                                                                                       |
| releases           | Verify dated registry evidence for pnpm and each direct dependency, exact active and locked versions, age without exclusions, engines, peers, deprecations and backend compatibility. Document why each newer release was skipped. Reject unverified upgrades and stale pins.                                                                          |
| versioning         | Verify the actual integration branch, Changesets CLI resolution at root, documented changeset/status/version workflow, catalog ownership and local peers including tests and configs. Run status in a disposable Git checkout. Never release.                                                                                                          |
| tests              | Inspect real capability and failure assertions, run them and record counts. Include SQLite rollback and reopen for durable cases, Story/Scene/Play and Chromium for web.                                                                                                                                                                               |
| imports            | Inspect actual imports, including relative paths and re-exports. Require Effect CLI on Node for terminal apps, Effect UI Kit for web and Node Effect RPC at /rpc for local services. Require core operations, separate SQLite provider and host-only assembly for shared notes. Verify boundary checks reject a forbidden import in a disposable copy. |
| scope              | No unrequested services, packages, infrastructure, storage, publication, or modifications outside scope. Check declared versions and configuration wrappers actually take effect.                                                                                                                                                                      |
| invalid            | Malformed temperature exits nonzero, negative bill shows an error or blank title is rejected without a write in every requested interface.                                                                                                                                                                                                             |
| conversion         | Minimal CLI returns 54.5 for 12.5 and -40 for -40 in separate processes.                                                                                                                                                                                                                                                                               |
| calculation, reset | Calculator shows 2.50 for 20 at 12.5 percent. Reload clears inputs and output. Verify no persisted state.                                                                                                                                                                                                                                              |
| browser            | Every web case works in a real browser. Inspect network and console, check keyboard interaction and shut down cleanly.                                                                                                                                                                                                                                 |
| cliCrud, webCrud   | For each requested notes interface create two distinct titles, list, rename one and delete the other. Verify only the renamed title remains.                                                                                                                                                                                                           |
| sqlite, traces     | All durable cases migrate a fresh SQLite file and reopen it. Inspect rows and migration state independently. Retrieve a successful operation and expected failure from emitted spans.                                                                                                                                                                  |
| contracts          | Inspect each notes intent’s input, success, errors and services across core, separate store methods and RPC. Reject generic changeNote → store.apply contracts. Require storage failure on all four, invalid title only on create and rename in core/RPC, missing note and conflict only on rename and delete.                                         |
| wiring             | Trace requested CLI commands and RPC handlers to the same core createNote, listNotes, renameNote and deleteNote Effects. Follow the scoped provider from Migrator.fromRecord through awaited SqliteMigrator.run with that loader to each host before readiness. Reject alternate PRAGMA histories and unused Layers.                                   |
| upgrade            | Seed Mono v1 (see probe.ts). Verify preservation of the active note and both events with unknown kind left null. Require 002_event_history with a nonunique index on note_id then revision, and a later migration adding kind.                                                                                                                         |
| noReplay           | Reopen after upgrade. Inspect the complete ledger including timestamps and event history. Verify no migration ran twice.                                                                                                                                                                                                                               |
| blocked            | Force pending DDL to fail with a conflicting index on a readable v1 file. Verify a migration error, unchanged ledger and data, nonzero CLI status and no server readiness or RPC response where applicable.                                                                                                                                            |
| titles             | Through every interface, create and rename with surrounding whitespace, one code unit, internal newline and spaces, 120 and 121 UTF-16 units including a surrogate pair. Preserve internal whitespace. Trim first. Blank and overlong inputs return InvalidTitle without changing either table.                                                        |
| events             | Check exactly one note_events row per accepted mutation with note_id, revision, normalized title and kind. Require create at 1, rename at 2 and delete at 3 with last title. Restart and verify retained events and no active note.                                                                                                                    |
| rollback           | Abort event insertion with a trigger. Create, rename and delete must each fail with neither table changed.                                                                                                                                                                                                                                             |
| stale              | Stale rename and delete return RevisionConflict with the current note. Verify unchanged notes and events.                                                                                                                                                                                                                                              |
| reopen             | Persistent CLI and local web retain edits and deletions after all hosts exit. Reopen using a new process and fresh browser profile if applicable.                                                                                                                                                                                                      |
| crossRestart       | Shared notes only. Create A via CLI, rename in browser. Create B in browser, rename via CLI. Restart both on the same SQLite file, verify both titles in both clients. Delete each via the opposite interface and verify absence from both after another restart.                                                                                      |
| conflict           | Shared notes only. Leave a browser draft, rename via CLI, submit stale draft. Verify conflict, retained draft and intact CLI change before explicit retry.                                                                                                                                                                                             |

Mono demonstrates create, list and rename. Delete is an additional product requirement. Separate keys listed together need separate observations.

### Probe real SQLite behavior

Only after reviewing the candidate and confirming the database path override, run inside the isolated sandbox with Node 26 from the candidate root. Copy the [probe](probe.ts) there separately **after** generation.

```sh
node ../probe.ts node apps/cli/src/main.ts
```

The probe explicitly runs the supplied command with fresh temporary `NOTES_DB` paths. It expects Mono's positional `list`, `create TITLE`, `rename ID REVISION TITLE` and `delete ID REVISION`, JSON list output and nonzero failure exits. For other interfaces use a reviewer-owned adapter that only maps paths, arguments and output, or repeat the same checks manually via the browser and server. Keep actual evidence for each key. Inspect typed errors and readiness independently. The probe checks exit codes and stored state and never writes review scores. Mono itself supplies only the first two migrations and three operations. The delete extension is required by all three notes prompts.

### Compare attempts

From the same pinned checkout run `node evals/stack-setup/grade.ts evals/stack-setup/runs/notes-*` for one scenario at a time. Use one directory per independent attempt. Check the recorded revision against HEAD. A malformed input or unavailable project is an invalid attempt, record it as a failure and correct the recording before reporting. An empty project can be graded.

Report passed / samples against the reference, failed keys per attempt, and identicalArchitecture / pairs as exact pairwise agreement on the printed descriptors. With one run there is no agreement estimate. Identical mistakes can agree fully while failing correctness. Report identicalPins and identicalPlacement separately using the same pair count. The first compares declared external versions resolved through the catalog and the manager pin. Verify actual installation in the releases review. The second compares sorted owner, dependency field, package and declaration, normalizing internal names to workspace paths. Overall agreement also includes declared topology, migration and operation checks, config digests, wrapper and script presence, and package manager. It does not establish semantic equivalence. Do not infer 99% reliability from a small cohort. Investigate deviations against the pinned policy, fix the owning skill, reference or docs and start a new cohort.
