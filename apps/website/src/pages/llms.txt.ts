import { getCollection } from "astro:content";
import type { APIRoute } from "astro";
import { sectionOrder } from "../data/navigation";

export const GET: APIRoute = async () => {
  const entries = await getCollection("docs");
  const sections = sectionOrder.map((label) => {
    const links = entries
      .filter(({ data }) => data.section === label)
      .sort((a, b) => a.data.order - b.data.order)
      .map(({ id, data }) => `- [${data.title}](/docs/${id}/): ${data.description}`);
    return `## ${label}\n\n${links.join("\n")}`;
  });
  const text = [
    "# The Stack",
    "> Urban Faubion’s blueprint for building applications with AI agents.",
    "For senior TypeScript and full-stack engineers. This release helps readers understand and evaluate the principles, architecture, tools, and tradeoffs. No installation is required.",
    "## Core ideas\n\nUnderstandability, confidence, fast feedback, and simplicity guide the choices. Strict TypeScript models valid data; Effect makes work, failures, resources, and dependencies explicit. Add XState when events and lifecycle transitions need a model. Use a pnpm monorepo. Every maintained Stack project uses Lefthook to run pnpm check before commits. That command delegates to pnpm format (writes changes), pnpm lint (safe fixes, then unresolved failures), pnpm typecheck, and pnpm test. Run the same gate in CI and review its automatic edits. Agents must correct failures and rerun the gate, never bypass it or weaken the checks. Additional tools must justify their cost.",
    "## Scope\n\nThis is an informational website, not an application starter, hosted tool service, or installer. Public setup/migration/update skills and packaged lint configurations are not included. Tool pages are selection guidance, not a verified compatibility matrix. Reading these pages does not authorize project changes or install enforcement. Evaluate an existing project read-only before proposing changes, preserve its working conventions, and verify exact compatibility before adoption.",
    ...sections,
    "## Source\n\n- [Public repository](https://github.com/urban/the-stack)\n\nDocumentation links are relative to this website’s root. The technology catalog links to individual tool references and upstream documentation.",
  ].join("\n\n");
  return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
