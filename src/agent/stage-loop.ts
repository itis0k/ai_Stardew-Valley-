import type { Character } from "../domain/character";
import { decideAction } from "../domain/agent";
import type { WorldState } from "../domain/world";

export type AgentStage = "morning" | "noon" | "evening" | "night";

export type StageCharacterResult = {
  characterId: string;
  characterName: string;
  stage: AgentStage;
  action: ReturnType<typeof decideAction>;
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
};

export type StageLoopResult = {
  stage: AgentStage;
  worldTime: WorldState["time"];
  timeline: {
    id: string;
    title: string;
    summary: string;
    status: "completed";
  }[];
  results: StageCharacterResult[];
};

function getStageLocation(character: Character, action: ReturnType<typeof decideAction>) {
  if (action.kind === "talk") {
    return "广场";
  }
  return character.schedule[0] ?? "未知地点";
}

function buildSummary(character: Character, action: ReturnType<typeof decideAction>, stage: AgentStage) {
  if (action.kind === "talk") {
    return `${character.name} 在 ${stage} 选择和玩家交流。`;
  }
  return `${character.name} 在 ${stage} 前往 ${action.target}。`;
}

export async function runStageLoop(input: {
  world: WorldState;
  stage: AgentStage;
}): Promise<StageLoopResult> {
  const results = input.world.characters.map((character) => {
    const relation = input.world.relations[`player:${character.id}`] ?? {
      affection: 0,
      trust: 0,
      familiarity: 0,
    };
    const action = decideAction({
      character,
      worldTime: input.world.time,
      relation,
    });

    return {
      characterId: character.id,
      characterName: character.name,
      stage: input.stage,
      action,
      summary: buildSummary(character, action, input.stage),
      details: {
        role: character.role,
        personality: character.personality,
        location: getStageLocation(character, action),
        relation,
      },
    } satisfies StageCharacterResult;
  });

  return {
    stage: input.stage,
    worldTime: input.world.time,
    timeline: [
      {
        id: `stage:${input.stage}`,
        title: `${input.stage} 阶段`,
        summary: `已推演 ${results.length} 名角色的阶段结果`,
        status: "completed",
      },
    ],
    results,
  };
}
