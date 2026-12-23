# The Stack

The Stack is a guide to building **local-first TypeScript apps with Effect**. It includes
three skills that help coding agents build a new app, migrate an existing one, or review
changes to the architecture and dependencies.

**Separate specifications from implementations.** Start a review with what each operation accepts, returns, stores and exposes. Compare the behavior before and after an agent's change. The guide
shows where to put each rule, how to share it across interfaces, and how to test it
when something goes wrong.

[Read the guide](https://the-stack.urbanfaubion.com/docs/introduction) ·
[The Stack Mono on GitHub](https://github.com/urban/the-stack-mono) ·
[Give your agent the guide](https://the-stack.urbanfaubion.com/llms.txt)

For a working example, follow the [Notes quick start](https://github.com/urban/the-stack-mono#quick-start).
The [architecture walkthrough](https://the-stack.urbanfaubion.com/docs/concepts/local-first-application)
shows how the browser and CLI share validation, conflict handling, and a local SQLite database.

## Try it on your project

For a first pass, open your project in a coding agent and give it this prompt. No installation
is required.

> Read https://the-stack.urbanfaubion.com/llms.txt and this project's instructions.
> Show me one operation's specification and its branded inputs, outputs and failures.
> What persists if the operation succeeds but the caller loses the reply? Show me the relevant files, one improvement, and a test that would
> prove it works. Leave the project unchanged.

The [Agents guide](https://the-stack.urbanfaubion.com/llms.txt) links to Markdown versions
of every article. You can also use **View as Markdown** or **Copy as Markdown** on a docs
page to share just that topic.

Read [Execution policies](https://the-stack.urbanfaubion.com/docs/concepts/execution-policies) for retries, deadlines and partial results. [Agent workflows](https://the-stack.urbanfaubion.com/docs/concepts/agent-workflows) shows how an agent can request human approval and resume after a restart.

## Choose a skill

| Goal                        | Skill                                        | What to expect                                                                                                                             |
| --------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Build in an empty directory | [stack-setup](skills/stack-setup/SKILL.md)   | A working app, tests, and commands to run it. Ask for a plan only to explore the design first.                                             |
| Migrate an existing app     | [stack-adopt](skills/stack-adopt/SKILL.md)   | A step-by-step plan to preserve behavior and data, with checks and a way to undo each step.                                                |
| Review a Stack project      | [stack-update](skills/stack-update/SKILL.md) | A comparison with the [current standards](https://the-stack.urbanfaubion.com/docs/references/changelog) and available dependency versions. |

1. Follow [Using the skills](https://the-stack.urbanfaubion.com/docs/skills#load-a-skill) to check
   out a revision you trust outside your project. Keep the complete skill folder together.
2. Open the target project in your agent. Give it the absolute path to the skill's
   `SKILL.md`, or copy the folder into your agent's skills directory and invoke it by name.
3. Describe the behavior you need and how you'll know it works. Each skill starts with
   a read-only review. Give explicit approval for edits, installs, or checks that write files.

For example, in an empty directory with the setup skill installed in Codex, try this request.

> Use `$stack-setup` to build a notes app. Let me create, list, and rename notes in a browser
> and a terminal. Keep my notes across restarts and protect an unsaved draft if the title
> changes in the other interface. You may create files and install dependencies here.
> Show me the conflict test and how to run both interfaces.

## Run the website locally

This repository contains the [guide source](src/content), the [skills](skills), and the
static site that publishes the guide. You can build the site and use all three skills
without cloning The Stack Mono.

Use [Node 26.13.0](.node-version) and [pnpm 12.29.0](package.json) from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL Vite prints, usually `http://localhost:4321`. To run the full checks,
install Chromium once with `pnpm exec playwright install chromium`, then run `pnpm check`.
It applies formatting and lint fixes, checks types, builds the site, and runs the tests.

### Effect warnings

`pnpm lint` prints the patched linter's diagnostics and applies fixes. After formatting,
`pnpm lint:warnings` checks the final source without writing. It compares each Effect API
notice with [the inventory](effect-warnings.txt) by file, rule, qualified API and trimmed
source line. Line numbers can shift. Repeated uses count separately. Any other Effect
warning fails the check.

Fix new warnings in source. Remove the corresponding row when you resolve a warning.
If you edit a line that retains the same API use, review the change and update only the
source text in its row. The check rejects stale rows and increases for any file, rule
and API compared with local `HEAD` or the pull request's base commit. Run `pnpm check`
again before committing. Never regenerate the inventory to accept new warnings.

## Versioning

The website, guide, and skills share one version. [Changesets](.changeset/README.md)
collects release notes for `the-stack`. The [Stack changelog](https://the-stack.urbanfaubion.com/docs/references/changelog)
tracks revisions to the standards independently of releases.

## Acknowledgments

- [Joel Hooks' Rat Stack](https://github.com/joelhooks/rat-stack) helped shape the advice
  on tracing operations during development.
- [Dillon Mulroy's anti-slop](https://github.com/dmmulroy/anti-slop) informed the use of
  lint rules to catch recurring mistakes in agent-written code.
- [Matt Pocock's skills](https://github.com/mattpocock/skills) inspired the focus on
  one task per skill.

## License

The [MIT License](LICENSE) covers the original website code, guide, diagrams, examples,
and agent skills.

The bundled fonts retain their SIL Open Font License 1.1 notices for
[Inter](public/fonts/inter-OFL.txt), [IBM Plex Mono](public/fonts/ibm-plex-mono-OFL.txt),
and [Source Serif 4](public/fonts/source-serif-4-OFL.txt).
