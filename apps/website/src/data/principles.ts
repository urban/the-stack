export const principles = {
  "valid-states": "Make illegal states unrepresentable",
  "early-feedback": "Keep feedback loops fast, tight, and early",
  "explicit-behavior": "Make behavior explicit",
  "shared-understanding": "Build a shared understanding",
  "functional-composition": "Favor composition that compounds",
  "deep-modules": "Design deep modules with simple APIs",
  "bounded-work": "Bound work and resource use",
  "earned-complexity": "Make complexity earn its place",
  "trustworthy-system": "Ship a smaller, trustworthy system",
} as const;

export type PrincipleId = keyof typeof principles;
