import { useEffect, useMemo, useState } from "react";
import EventFeed from "./components/EventFeed";
import CharacterPanel from "./components/CharacterPanel";
import DebugLogPanel from "./components/DebugLogPanel";
import TownMap from "./components/TownMap";
import DecisionPanel from "./components/DecisionPanel";
import SpeechPanel from "./components/SpeechPanel";
import MemoryPanel from "./components/MemoryPanel";
import ResultPanel from "./components/ResultPanel";
import type { AgentStage } from "./agent/stage-loop";
import type { WorldState } from "./domain/world";
import type { StructuredStageEvent } from "./streaming/types";

type StreamingStageResult = {
  stage: AgentStage;
  worldTime: WorldState["time"];
  events: StructuredStageEvent[];
  rawLog: string[];
  result: {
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
  const [stageResult, setStageResult] = useState<StreamingStageResult | null>(null);
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"events" | "logs">("events");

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
        const stageResponse = await fetch("/api/agent/stage-stream", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stage }),
        });
        if (!stageResponse.ok) throw new Error("无法加载流式阶段结果");
        const nextStageResult = (await stageResponse.json()) as StreamingStageResult;
        if (!active) return;
        setStageResult(nextStageResult);
        setExpandedEventId(nextStageResult.events.at(-1)?.id ?? null);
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
    return stageResult.result.results.map((result) => ({
      id: result.characterId,
      name: result.characterName,
      role: result.details.role,
      personality: result.details.personality,
      stageSummary: result.summary,
      relation: result.details.relation,
    }));
  }, [stageResult, world]);

  const decisionItems = useMemo(() => {
    if (!stageResult) return [];
    return stageResult.result.results.map((result) => `${result.characterName}：${result.action.kind} -> ${result.action.target}`);
  }, [stageResult]);

  const speechItems = useMemo(() => {
    if (!stageResult) return [];
    return stageResult.rawLog.length > 0 ? stageResult.rawLog : stageResult.result.results.map((result) => result.summary);
  }, [stageResult]);

  const memoryItems = useMemo(() => {
    if (!stageResult) return [];
    return [
      `阶段摘要：${stageResult.result.timeline.at(-1)?.summary ?? "暂无摘要"}`,
      ...stageResult.result.results.map((result) => `${result.characterName}：${result.summary}`),
    ];
  }, [stageResult]);

  const resultItems = useMemo(() => {
    if (!stageResult) return [];
    return [
      `阶段：${stageResult.stage}`,
      `状态：${stageResult.result.timeline.at(-1)?.status ?? "unknown"}`,
      `参与角色：${stageResult.result.results.map((result) => result.characterName).join(" / ")}`,
    ];
  }, [stageResult]);

  return (
    <main className="app-shell">
      <section className="hero">
        <p className="eyebrow">AI Agent Town</p>
        <h1>阶段流式推演已经接到 API 和前端</h1>
        <p className="hero-copy">
          前端默认展示结构化事件流，同时保留原始调试日志。数据来自 `/api/world` 和 `/api/agent/stage-stream`。
        </p>
        <div className="mode-switcher" role="tablist" aria-label="视图切换">
          <button type="button" aria-pressed={mode === "events"} onClick={() => setMode("events")}>
            结构化事件
          </button>
          <button type="button" aria-pressed={mode === "logs"} onClick={() => setMode("logs")}>
            调试日志
          </button>
        </div>
      </section>

      {error ? <div className="error-banner">{error}</div> : null}

      {world && stageResult ? (
        <div className="layout">
          <TownMap worldTime={world.time} stage={stageResult.stage} />
          {mode === "events" ? (
            <section className="panel" aria-label="阶段面板">
              <div className="panel-header">
                <h2>阶段面板</h2>
                <p>默认展开结果，其他分区可折叠查看</p>
              </div>
              <ResultPanel title="结果" items={resultItems} />
              <DecisionPanel title="决策" items={decisionItems} />
              <SpeechPanel title="台词" items={speechItems} />
              <MemoryPanel title="记忆" items={memoryItems} />
              <EventFeed
                events={stageResult.events}
                expandedEventId={expandedEventId}
                onToggleEvent={(eventId) =>
                  setExpandedEventId((current) => (current === eventId ? null : eventId))
                }
                renderDetails={() => (
                  <div className="detail-stack">
                    {stageResult.result.results.map((result) => (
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
            </section>
          ) : (
            <DebugLogPanel logs={stageResult.rawLog} />
          )}
          <CharacterPanel characters={characters} />
        </div>
      ) : (
        <section className="panel">正在加载阶段结果...</section>
      )}

      <footer className="footer">可用阶段：{stages.join(" / ")}</footer>
    </main>
  );
}
