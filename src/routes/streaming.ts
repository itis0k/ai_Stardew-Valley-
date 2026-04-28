import type { FastifyInstance } from "fastify";
import { runStageLoop, type AgentStage } from "../agent/stage-loop";
import type { WorldState } from "../domain/world";
import type { StructuredStageEvent } from "../streaming/types";
import { callPythonAgentStage } from "../streaming/python-agent";

function buildStreamingPayload(input: {
  stage: AgentStage;
  world: WorldState;
  stageResult: {
    stage: AgentStage;
    worldTime: WorldState["time"];
    timeline: { id: string; title: string; summary: string; status: "completed" }[];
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
        relation: { affection: number; trust: number; familiarity: number };
      };
    }[];
  };
}) {
  const events: StructuredStageEvent[] = [];
  const rawLog: string[] = [];

  input.stageResult.results.forEach((result, index) => {
    const base = {
      stage: input.stage,
      characterId: result.characterId,
      timestamp: Date.UTC(2026, 3, 28, 8, index, 0),
    };

    events.push({
      id: `${result.characterId}:thinking`,
      type: "thinking",
      ...base,
      payload: {
        title: `${result.characterName} 正在分析`,
        summary: `根据 ${input.world.time.hour}:${String(input.world.time.minute).padStart(2, "0")} 的世界状态判断下一步。`,
      },
    });
    events.push({
      id: `${result.characterId}:deciding`,
      type: "deciding",
      ...base,
      payload: {
        title: `${result.characterName} 形成选择`,
        summary: `${result.action.kind} -> ${result.action.target}`,
      },
    });
    events.push({
      id: `${result.characterId}:speaking`,
      type: "speaking",
      ...base,
      payload: {
        title: `${result.characterName} 的输出`,
        summary: result.summary,
      },
    });
    events.push({
      id: `${result.characterId}:memory_update`,
      type: "memory_update",
      ...base,
      payload: {
        title: `${result.characterName} 写入记忆`,
        summary: `${result.details.location} · ${result.details.role}`,
      },
    });
    rawLog.push(`[${result.characterId}] ${result.summary}`);
  });

  events.push({
    id: `stage:${input.stage}:final`,
    type: "final",
    stage: input.stage,
    characterId: "system",
    timestamp: Date.UTC(2026, 3, 28, 8, 59, 59),
    payload: {
      title: "阶段结束",
      summary: `共生成 ${input.stageResult.results.length} 条角色结果`,
    },
  });

  return {
    stage: input.stage,
    worldTime: input.stageResult.worldTime,
    events,
    rawLog,
    result: input.stageResult,
  };
}

export function registerStreamingRoutes(app: FastifyInstance, world: WorldState) {
  app.post("/api/agent/stage-stream", async (request, reply) => {
    const body = request.body as { stage?: AgentStage } | undefined;
    if (!body?.stage) {
      return reply.status(400).send({ error: "stage is required" });
    }

    const pythonStageResult = await callPythonAgentStage({ world, stage: body.stage });
    const stageResult = pythonStageResult ?? (await runStageLoop({ world, stage: body.stage }));
    return buildStreamingPayload({ stage: body.stage, world, stageResult });
  });
}
