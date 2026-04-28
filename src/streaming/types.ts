import type { AgentStage } from "../agent/stage-loop";

export type StreamEventType = "thinking" | "deciding" | "speaking" | "memory_update" | "log" | "final";

export type StreamEvent = {
  id: string;
  type: StreamEventType;
  stage: AgentStage;
  characterId: string;
  timestamp: number;
  payload: Record<string, unknown>;
};

export type StructuredStageEvent = StreamEvent;

export function normalizeStreamEvent(input: Omit<StreamEvent, "id" | "timestamp"> & Partial<Pick<StreamEvent, "id" | "timestamp">>) {
  return {
    id: input.id ?? `${input.stage}:${input.characterId}:${input.type}`,
    timestamp: input.timestamp ?? Date.now(),
    type: input.type,
    stage: input.stage,
    characterId: input.characterId,
    payload: input.payload,
  } satisfies StreamEvent;
}
