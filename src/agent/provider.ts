import { normalizeAgentOutput, type AgentOutput } from "./types";

export type AgentProvider = {
  generateDecision(prompt: string): Promise<Partial<AgentOutput>>;
};

export function normalizeProviderDecision(output: Partial<AgentOutput> & Pick<AgentOutput, "action" | "target" | "speech">) {
  return normalizeAgentOutput(output);
}
