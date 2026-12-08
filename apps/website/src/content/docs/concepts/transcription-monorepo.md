---
title: A transcription tool in a monorepo
description: Share a TypeScript operation between a CLI and an MCP server, and validate the Python worker protocol with Effect Schema.
section: Concepts
order: 4
---

A user transcribes a local audio file from the terminal. An agent requests the same transcript through an MCP tool. Both entry points call a TypeScript operation called `transcribe`. It requests a `Transcription` service, and each host supplies a Layer that runs a local model through Python. The [reservation example](/docs/concepts/capability-design) uses the same responsibility model with a storage provider.

## Lay out the workspace

```text
transcription/
├── pnpm-workspace.yaml
├── apps/
│   ├── cli/                   # Command and stdout, stderr, exit status
│   └── mcp/                   # Tool registration and MCP responses
└── packages/
    ├── core/                  # Operation, domain rules, service contract
    └── transcription-python/  # Python Layer, wire codec, worker script
```

The CLI and MCP server have their own runtime entry points and transport dependencies. The provider package gives the worker protocol, Python dependencies, and process integration tests one home. Keep the domain rules and workflow in `core` while they share ownership. Extract another capability package when reuse, dependency enforcement, or focused verification gives the split a purpose.

## Enforce the import direction

An arrow shows a workspace import. The subprocess call crosses a separate runtime boundary.

```text
cli and mcp ────────────────> core (transcribe)
cli and mcp host setup ─────> transcription-python (live Layer)
transcription-python ───────> core/contract (Transcription)
```

Declare these workspace dependencies in the packages that use them. Export `transcribe` from `@transcription/core`, the service and its types from `@transcription/core/contract`, and a controlled Layer from `@transcription/core/testing`. The provider exports `PythonTranscriptionLive` from `@transcription/transcription-python`. Its worker and codecs stay private.

Limit provider imports in each app to its startup module. In the workspace check, allow the CLI to use `transcribe` from `@transcription/core` and forbid `core` from importing `@transcription/transcription-python`. Apply the same check to relative paths, re-exports, and indirect imports. Keep the core's public and testing entries safe to load without starting a process or loading the Python provider. See [automated checks](/docs/concepts/automated-checks#enforce-supported-architectural-boundaries) for how to verify allowed and forbidden edges.

## Call the same operation from both entry points

`Transcription.recognize` takes an audio path and returns a transcript with typed failures. The public operation owns the shared input rule and delegates model work through that service contract. It uses `Effect` from `effect` and `Transcription` from the core contract module.

```ts
export const transcribe = (audioPath: string) =>
  Effect.gen(function* () {
    if (audioPath.trim().length === 0) {
      return yield* Effect.fail({ _tag: "MissingSource" } as const);
    }

    const transcription = yield* Transcription;
    return yield* transcription.recognize({ audioPath });
  });
```

The handler in `apps/cli/src/command.ts` runs after argument parsing. The handler in `apps/mcp/src/tool.ts` runs after MCP tool input validation. Each imports `transcribe` from `@transcription/core`.

```ts
const runCommand = (file: string) => transcribe(file);

const runTool = ({ audioPath }: { audioPath: string }) => transcribe(audioPath);
```

Each host assembles a runtime at startup. `PythonTranscriptionLive` provides the service and uses the process spawner supplied by `NodeServices.layer` from `@effect/platform-node`. `Layer` and `ManagedRuntime` come from `effect`.

```ts
const live = PythonTranscriptionLive.pipe(Layer.provide(NodeServices.layer));
const runtime = ManagedRuntime.make(live);
```

Run the handler's Effect with `runtime.runPromiseExit` and pass the caller's cancellation signal when available. The CLI prints transcript text on stdout and maps failures to stderr and an exit status. The MCP server maps the same typed outcome to a tool result or a tool error. Dispose the runtime when the command finishes or the server shuts down. Shared validation and model behavior stay in the operation and service, so a change there reaches both callers.

## Validate the Python subprocess protocol

The provider translates between the service and a private wire protocol. For one request, write a single JSON document to stdin, close stdin, and read one JSON reply from stdout. The reply carries either a transcript or a declared model error. The worker exits successfully after sending either valid reply, and a nonzero exit indicates a process failure.

Effect Schema is required at the external process boundary. Use the request schema to encode outgoing data, and decode stdout against the success and error schemas before using it. The provider uses `Effect` and `Schema` from `effect` alongside its own `runWorker` function. `Schema.fromJsonString` handles JSON serialization and parsing as part of the codec. [Effect Schema reference](https://effect.website/docs/v4/api/effect/Schema#fromjsonstring)

```ts
const RequestJson = Schema.fromJsonString(Schema.Struct({ audio_path: Schema.String }));
const Success = Schema.Struct({ status: Schema.Literal("ok"), transcript: Schema.String });
const WorkerError = Schema.Struct({
  status: Schema.Literal("error"),
  code: Schema.Literals(["unsupported_audio", "model_failed"]),
});
const ReplyJson = Schema.fromJsonString(Schema.Union([Success, WorkerError]));

const recognize = ({ audioPath }: { audioPath: string }) =>
  Effect.gen(function* () {
    const input = yield* Schema.encodeEffect(RequestJson)({ audio_path: audioPath }).pipe(
      Effect.mapError(() => ({ _tag: "ProtocolError", stage: "request" }) as const),
    );
    const stdout = yield* runWorker(input);
    const reply = yield* Schema.decodeUnknownEffect(ReplyJson)(stdout).pipe(
      Effect.mapError(() => ({ _tag: "ProtocolError", stage: "reply" }) as const),
    );

    if (reply.status === "ok") return { text: reply.transcript };
    if (reply.code === "unsupported_audio") {
      return yield* Effect.fail({ _tag: "UnsupportedAudio" } as const);
    }
    return yield* Effect.fail({ _tag: "ModelFailure" } as const);
  });
```

A worker reply of `{"status":"ok","transcript":42}` fails decoding and becomes `ProtocolError`. A valid `unsupported_audio` reply becomes `UnsupportedAudio`. The Layer supplies this implementation of `recognize` through the core service contract, without exposing wire fields or raw worker errors.

`runWorker` owns subprocess I/O and lifecycle. Use a scoped child process, drain stdout and stderr concurrently, bound both streams, and check the exit status. Reserve stderr for diagnostics. Map launch, I/O, output-limit, and nonzero-exit failures to a typed `ProcessFailure`, and a deadline to `TimedOut`. On interruption, close the process scope and verify cleanup before replacing a worker that owns an exclusive resource. [Effect child process example](https://github.com/Effect-TS/effect/blob/main/ai-docs/src/60_child-process/10_working-with-child-processes.ts)

If model startup dominates latency, the same Layer can manage a warm worker. Use newline-delimited JSON with schema validation per message, a readiness handshake, request IDs, and an explicit deadline for each request. Start with one request in flight. If the model cannot cancel an invocation, terminate the worker when computation must stop and verify cleanup before reacquiring an exclusive resource.

## Verify the seams

- Supply the controlled Layer through `@transcription/core/testing` and run the CLI command and MCP tool with the same input. Check the shared transcript and how each entry point presents a typed failure.
- Run the live Layer against a small Python fixture that returns a valid reply, an invalid reply, a declared model error, or a failing exit status. Exercise a timeout and verify that the child exits when cancelled. Use a real model integration check for actual transcription behavior.
- Put the import rules in the workspace gate. Prove that the public imports pass and the core-to-provider import fails, including when reached through a re-export.
