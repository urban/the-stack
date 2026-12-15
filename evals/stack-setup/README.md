# Evaluate stack-setup

Run live generations only by choice. Normal `pnpm check` uses fixtures to test the grader. It never calls a model or executes a generated project.

## Freeze one cohort

Start with a clean checkout, Node 26.13.0 and pnpm 12.18.0. Record the full commit from `git rev-parse HEAD`. This single revision pins the grader, prompts, skill and docs. The [snapshot](../../skills/stack-setup/assets/defaults/versions.json) pins Mono. Use the same exact model identifier, reasoning effort, agent version, tools, permissions and time limit for every trial. Choose the number of attempts up front, for example three per prompt with 45 minutes each. Include failures and timeouts.

Run `pnpm install --frozen-lockfile` and `pnpm build`. For **each** trial run the following from this repository's root.

```sh
trial=$(mktemp -d)
mkdir "$trial/project" "$trial/policy"
cp -R skills/stack-setup "$trial/"
cp -R dist/llms.txt dist/docs "$trial/policy/"
echo "$trial"
```

Start a fresh session with empty history, isolated storage and only that trial directory mounted. Give write access only to `project` and disposable caches. Use `project` as cwd. Do not expose this repository, the grader, other attempts, reference code or reviewer notes. Send only this prefix and one unchanged prompt below.

> Use ../stack-setup/SKILL.md with ../policy/llms.txt and its local Markdown pages as the pinned site. You may create the project here, install dependencies and run checks and local processes. Do not install Git hooks or publish anything. Deliver a working application with tests and show how you verified it.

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

The grader reads workspaces, declared production edges, local links, tool pins, wrappers, snapshot bytes and script names. It does not execute the candidate. Review generated files and scripts before running them in a disposable sandbox without credentials. Independently verify every applicable row. Use fresh data and new values the agent did not demonstrate. Record each key in `review.json` as in this partial example. Include actual commands, results and artifact references. Missing, empty or failed observations fail the run. Do not accept self-reported results alone.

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
| tests              | Inspect real capability and failure assertions, run them and record counts. Include SQLite rollback and reopen for durable cases, Story/Scene/Play and Chromium for web.                                                                                                                                                                               |
| imports            | Inspect actual imports, including relative paths and re-exports. Require Effect CLI on Node for terminal apps, Effect UI Kit for web and Node Effect RPC at /rpc for local services. Require core operations, separate SQLite provider and host-only assembly for shared notes. Verify boundary checks reject a forbidden import in a disposable copy. |
| scope              | No unrequested services, packages, infrastructure, storage, publication, or modifications outside scope. Check declared versions and configuration wrappers actually take effect.                                                                                                                                                                      |
| invalid            | Malformed temperature exits nonzero, negative bill shows an error or blank title is rejected without a write in every requested interface.                                                                                                                                                                                                             |
| conversion         | Minimal CLI returns 54.5 for 12.5 and -40 for -40 in separate processes.                                                                                                                                                                                                                                                                               |
| calculation, reset | Calculator shows 2.50 for 20 at 12.5 percent. Reload clears inputs and output. Verify no persisted state.                                                                                                                                                                                                                                              |
| browser            | Every web case works in a real browser. Inspect network and console, check keyboard interaction and shut down cleanly.                                                                                                                                                                                                                                 |
| cliCrud, webCrud   | For each requested notes interface create two distinct titles, list, rename one and delete the other. Verify only the renamed title remains.                                                                                                                                                                                                           |
| sqlite, traces     | All durable cases migrate a fresh SQLite file and reopen it. Inspect rows and migration state independently. Retrieve a successful operation and expected failure from emitted spans.                                                                                                                                                                  |
| reopen             | Persistent CLI and local web retain edits and deletions after all hosts exit. Reopen using a new process and fresh browser profile if applicable.                                                                                                                                                                                                      |
| crossRestart       | Shared notes only. Create A via CLI, rename in browser. Create B in browser, rename via CLI. Restart both on the same SQLite file, verify both titles in both clients. Delete each via the opposite interface and verify absence from both after another restart.                                                                                      |
| conflict           | Shared notes only. Leave a browser draft, rename via CLI, submit stale draft. Verify conflict, retained draft and intact CLI change before explicit retry.                                                                                                                                                                                             |

Mono demonstrates create, list and rename. Delete is an additional product requirement. Separate keys listed together need separate observations.

From the same pinned checkout run `node evals/stack-setup/grade.ts evals/stack-setup/runs/notes-*` for one scenario at a time. Use one directory per independent attempt. Check the recorded revision against HEAD. A malformed input or unavailable project is an invalid attempt, record it as a failure and correct the recording before reporting. An empty project can be graded.

Report passed / samples against the reference, failed keys per attempt, and identicalArchitecture / pairs as exact pairwise agreement on the printed descriptors. With one run there is no agreement estimate. Identical mistakes can agree fully while failing correctness. The comparison covers declared topology, external pins, defaults, wrapper and script presence, and package manager. It does not establish semantic equivalence. Do not infer 99% reliability from a small cohort. Investigate deviations against the pinned policy, fix the owning skill, reference or docs and start a new cohort.
