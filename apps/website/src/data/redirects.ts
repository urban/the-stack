// Canonical article ownership after the publication simplification.
// Markdown aliases reuse the canonical rendering and stay out of navigation.
export const documentationRedirects = {
  "/docs/getting-started": "/docs/introduction",
  "/docs/concepts/language-choices": "/docs/references/technologies/typescript",
  "/docs/concepts/agent-skills": "/docs/introduction#work-with-an-agent",
  "/docs/references/faq": "/docs/introduction",
  "/docs/concepts/capability-design": "/docs/concepts/local-first-application",
  "/docs/concepts/transcription-monorepo": "/docs/concepts/local-first-application",
  "/docs/references/technologies/effect-language-service":
    "/docs/references/technologies/effect-tsgo",
  "/docs/references/technologies/effect-atom": "/docs/references/technologies/effect-ui",
  "/docs/references/technologies/effect-ui-kit": "/docs/references/technologies/effect-ui",
  "/docs/references/technologies/effect-vitest": "/docs/references/technologies/vitest",
  "/docs/references/technologies/playwright": "/docs/references/technologies/vitest",
  "/docs/references/technologies/turborepo": "/docs/references/technologies/pnpm",
} as const;
