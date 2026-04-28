import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../src/App";

const world = {
  time: { day: 1, hour: 18, minute: 0 },
  characters: [
    { id: "elara", name: "Elara", role: "farmer", personality: "warm", schedule: ["field"] },
    { id: "noah", name: "Noah", role: "baker", personality: "calm", schedule: ["bakery"] },
  ],
  relations: {
    "player:elara": { affection: 2, trust: 6, familiarity: 4 },
    "player:noah": { affection: 1, trust: 2, familiarity: 3 },
  },
};

const stageResult = {
  stage: "evening",
  worldTime: world.time,
  events: [
    {
      id: "elara:thinking",
      type: "thinking",
      stage: "evening",
      characterId: "elara",
      timestamp: 1714291200000,
      payload: { title: "Elara 正在分析", summary: "根据 18:00 的世界状态判断下一步。" },
    },
    {
      id: "stage:evening:final",
      type: "final",
      stage: "evening",
      characterId: "system",
      timestamp: 1714294799000,
      payload: { title: "阶段结束", summary: "共生成 2 条角色结果" },
    },
  ],
  rawLog: ["[elara] Elara 在 evening 选择和玩家交流。"],
  result: {
    stage: "evening",
    worldTime: world.time,
    timeline: [{ id: "stage:evening", title: "evening 阶段", summary: "已推演 2 名角色的阶段结果", status: "completed" }],
    results: [
      {
        characterId: "elara",
        characterName: "Elara",
        stage: "evening",
        action: { kind: "talk", target: "player" },
        summary: "Elara 在 evening 选择和玩家交流。",
        details: {
          role: "farmer",
          personality: "warm",
          location: "广场",
          relation: { affection: 2, trust: 6, familiarity: 4 },
        },
      },
      {
        characterId: "noah",
        characterName: "Noah",
        stage: "evening",
        action: { kind: "work", target: "bakery" },
        summary: "Noah 在 evening 前往 bakery。",
        details: {
          role: "baker",
          personality: "calm",
          location: "bakery",
          relation: { affection: 1, trust: 2, familiarity: 3 },
        },
      },
    ],
  },
};

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL) => {
      if (String(input) === "/api/world") {
        return new Response(JSON.stringify(world), { status: 200 });
      }
      if (String(input) === "/api/agent/stage-stream") {
        return new Response(JSON.stringify(stageResult), { status: 200 });
      }
      return new Response("not found", { status: 404 });
    }),
  );
});

describe("deepseek view", () => {
  it("shows structured events by default and switches to debug logs", async () => {
    render(<App />);

    await waitFor(() => expect(screen.getByRole("heading", { name: "阶段事件流" })).toBeInTheDocument());
    expect(screen.getByText("Elara 正在分析")).toBeInTheDocument();
    expect(screen.getByText("Elara 在 evening 选择和玩家交流。")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "调试日志" }));
    expect(screen.getByRole("heading", { name: "调试日志" })).toBeInTheDocument();
    expect(screen.getByText("[elara] Elara 在 evening 选择和玩家交流。")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "结构化事件" }));
    expect(screen.getByRole("heading", { name: "阶段事件流" })).toBeInTheDocument();
  });
});
