import { useEffect, useMemo, useState } from "react";
import EventFeed from "./components/EventFeed";
import CharacterPanel from "./components/CharacterPanel";
import TownMap from "./components/TownMap";
import type { AgentStage } from "./agent/stage-loop";
import type { WorldState } from "./domain/world";

type StageLoopResult = {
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

const stages: AgentStage[] = ["morning", "noon", "evening", "night"];

function getStageByTime(time: WorldState["time"]): AgentStage {
  if (time.hour < 11) return "morning";
  if (time.hour < 14) return "noon";
  if (time.hour < 19) return "evening";
  return "night";
}

export default function App() {
  const [world, setWorld] = useState<WorldState | null>(null);
  const [stageResult, setStageResult] = useState<StageLoopResult | null>(null);
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const worldResponse = await fetch("/api/world");
        if (!worldResponse.ok) throw new Error("无法加载世界状态");
        const nextWorld = (await worldResponse.json()) as WorldState;
        if (!active) return;
        setWorld(nextWorld);

        const stage = getStageByTime(nextWorld.time);
        const stageResponse = await fetch("/api/agent/stage", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stage }),
        });
        if (!stageResponse.ok) throw new Error("无法加载阶段推演结果");
        const nextStageResult = (await stageResponse.json()) as StageLoopResult;
        if (!active) return;
        setStageResult(nextStageResult);
        setExpandedEventId(nextStageResult.timeline[0]?.id ?? null);
      } catch (loadError) {
        if (!active) return;
        setError(loadError instanceof Error ? loadError.message : "未知错误");
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  const characters = useMemo(() => {
    if (!stageResult || !world) return [];
    return stageResult.results.map((result) => ({
      id: result.characterId,
      name: result.characterName,
      role: result.details.role,
      personality: result.details.personality,
      stageSummary: result.summary,
      relation: result.details.relation,
    }));
  }, [stageResult, world]);

  return (
    <main className="app-shell">
      <section className="hero">
        <p className="eyebrow">AI Agent Town</p>
        <h1>阶段循环、路由和前端展示已接通</h1>
        <p className="hero-copy">
          前端默认展示简洁时间线，点击后展开结构化详情。数据来自 `/api/world` 和 `/api/agent/stage`。
        </p>
      </section>

      {error ? <div className="error-banner">{error}</div> : null}

      {world && stageResult ? (
        <div className="layout">
          <TownMap worldTime={world.time} stage={stageResult.stage} />
          <EventFeed
            events={stageResult.timeline}
            expandedEventId={expandedEventId}
            onToggleEvent={(eventId) =>
              setExpandedEventId((current) => (current === eventId ? null : eventId))
            }
            renderDetails={() => (
              <div className="detail-stack">
                {stageResult.results.map((result) => (
                  <article key={result.characterId} className="detail-card">
                    <h3>{result.characterName}</h3>
                    <p>
                      {result.stage} · {result.action.kind} · {result.action.target}
                    </p>
                    <dl>
                      <div>
                        <dt>角色</dt>
                        <dd>{result.details.role}</dd>
                      </div>
                      <div>
                        <dt>性格</dt>
                        <dd>{result.details.personality}</dd>
                      </div>
                      <div>
                        <dt>地点</dt>
                        <dd>{result.details.location}</dd>
                      </div>
                    </dl>
                  </article>
                ))}
              </div>
            )}
          />
          <CharacterPanel characters={characters} />
        </div>
      ) : (
        <section className="panel">正在加载阶段结果...</section>
      )}

      <footer className="footer">可用阶段：{stages.join(" / ")}</footer>
    </main>
  );
}
