export const principles = {
  specifications: "Separate specifications from implementations",
  "preserve-the-ability-to-change": "Preserve the ability to change",
  contracts: "Program against contracts and compose implementations",
  "valid-states": "Make illegal states unrepresentable",
  "early-feedback": "Build discipline into the feedback loop",
  "explicit-behavior": "Give behavior and resources clear owners",
  "shared-understanding": "Build a shared understanding",
  "functional-composition": "Compose deep capabilities",
  "deep-modules": "Design deep modules with simple APIs",
  "bounded-work": "Bound work and resource use",
  "earned-complexity": "Make complexity earn its place",
  "trustworthy-system": "Ship a smaller, trustworthy system",
} as const;

export type PrincipleId = keyof typeof principles;
