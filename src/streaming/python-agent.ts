import type { AgentStage } from "../agent/stage-loop";
import type { WorldState } from "../domain/world";

export type PythonAgentStageResult = {
  stage: AgentStage;
  worldTime: WorldState["time"];
  timeline: {
    id: string;
    title: string;
    summary: string;
    status: "completed";
  }[];
  results: {
    characterId: string;
    characterName: string;
    stage: AgentStage;
    action: { kind: string; target: string };
    summary: string;
    details: {
      role: string;
      personality: string;
      location: string;
      relation: {
        affection: number;
        trust: number;
        familiarity: number;
      };
    };
  }[];
  memorySummary: string;
};

export async function callPythonAgentStage(input: {
  stage: AgentStage;
  world: WorldState;
}): Promise<PythonAgentStageResult | null> {
  const baseUrl = process.env.PYTHON_AGENT_URL ?? "http://127.0.0.1:8001";

  try {
    const response = await fetch(`${baseUrl}/api/agent/stage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stage: input.stage,
        world: input.world,
        mode: "stage-run",
      }),
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as PythonAgentStageResult;
  } catch {
    return null;
  }
}
