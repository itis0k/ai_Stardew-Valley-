export type AgentStage = "morning" | "noon" | "evening" | "night";

export type AgentOutput = {
  action: string;
  target: string;
  participants: string[];
  speech: string;
  reason: string;
  memory_update: string;
  confidence: number;
};

export function normalizeAgentOutput(
  input: Partial<AgentOutput> & Pick<AgentOutput, "action" | "target" | "speech">,
): AgentOutput {
  return {
    action: input.action,
    target: input.target,
    participants: input.participants ?? [],
    speech: input.speech,
    reason: input.reason ?? "",
    memory_update: input.memory_update ?? "",
    confidence: input.confidence ?? 0.5,
  };
}
