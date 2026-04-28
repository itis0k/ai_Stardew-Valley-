import { runStageLoop, type AgentStage, type StageLoopResult } from "../agent/stage-loop";
import type { WorldState } from "../domain/world";
import { callPythonAgentStage } from "./python-agent";

export type FallbackStageInput = {
  world: WorldState;
  stage: AgentStage;
  error: Error;
};

export type FallbackStageResult = StageLoopResult & {
  fallbackReason: string;
};

export async function runFallbackStage(input: FallbackStageInput): Promise<FallbackStageResult> {
  const pythonStageResult = await callPythonAgentStage({
    world: input.world,
    stage: input.stage,
  });
  const stageResult =
    pythonStageResult ?? (await runStageLoop({
      world: input.world,
      stage: input.stage,
    }));

  return {
    ...stageResult,
    fallbackReason: input.error.message || "stream unavailable",
  };
}
