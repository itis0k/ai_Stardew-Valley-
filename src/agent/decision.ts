import { normalizeAgentOutput, type AgentOutput, type AgentStage } from "./types";
import type { Character } from "../domain/character";
import type { RelationState } from "../domain/relations";
import type { AgentProvider } from "./provider";

export type DecideAgentActionInput = {
  provider: AgentProvider;
  character: Character;
  stage: AgentStage;
  worldState: { time: { day: number; hour: number; minute: number }; location: string; activeEvents: string[] };
  relation: RelationState;
  memory: string[];
};

function fallbackDecision(input: DecideAgentActionInput): AgentOutput {
  if (input.relation.trust >= 5) {
    return normalizeAgentOutput({
      action: "talk",
      target: "player",
      speech: `我想在${input.stage}和你聊聊。`,
      reason: "信任足够高，优先社交。",
      memory_update: `${input.character.name} 在 ${input.stage} 主动和玩家交谈。`,
    });
  }

  const target = input.character.schedule[0] ?? "home";
  return normalizeAgentOutput({
    action: "work",
    target,
    speech: `我先去${target}忙一下。`,
    reason: "信任不足时优先执行日常工作。",
    memory_update: `${input.character.name} 在 ${input.stage} 继续日常工作。`,
  });
}

export async function decideAgentAction(input: DecideAgentActionInput): Promise<AgentOutput> {
  try {
    const prompt = JSON.stringify({
      character: input.character,
      stage: input.stage,
      worldState: input.worldState,
      relation: input.relation,
      memory: input.memory,
    });
    const output = await input.provider.generateDecision(prompt);
    return normalizeAgentOutput({
      action: output.action ?? "observe",
      target: output.target ?? "square",
      participants: output.participants,
      speech: output.speech ?? "我先看看情况。",
      reason: output.reason,
      memory_update: output.memory_update,
      confidence: output.confidence,
    });
  } catch {
    return fallbackDecision(input);
  }
}
