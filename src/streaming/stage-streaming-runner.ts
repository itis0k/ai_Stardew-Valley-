import { runStageLoop, type AgentStage, type StageLoopResult } from "../agent/stage-loop";
import type { WorldState } from "../domain/world";

export type StreamingStageChunk =
  | { kind: "thinking"; text: string }
  | { kind: "deciding"; text: string }
  | { kind: "speaking"; text: string }
  | { kind: "final"; text: string }
  | { kind: string; text: string };

export type StreamingStageEvent = {
  stage: AgentStage;
  index: number;
  kind: string;
  text: string;
};

export type StreamingStageInput = {
  world: WorldState;
  stage: AgentStage;
  streamChat: () => AsyncIterable<StreamingStageChunk>;
};

export type StreamingStageResult = StageLoopResult & {
  streamEvents: StreamingStageEvent[];
  rawLog: string;
};

export async function runStreamingStage(input: StreamingStageInput): Promise<StreamingStageResult> {
  const streamEvents: StreamingStageEvent[] = [];
  let index = 0;

  for await (const chunk of input.streamChat()) {
    streamEvents.push({
      stage: input.stage,
      index,
      kind: chunk.kind,
      text: chunk.text,
    });
    index += 1;
  }

  const stageResult = await runStageLoop({
    world: input.world,
    stage: input.stage,
  });

  return {
    ...stageResult,
    streamEvents,
    rawLog: streamEvents.map((event) => event.text).join("\n"),
  };
}
