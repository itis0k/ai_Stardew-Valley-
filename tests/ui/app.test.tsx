import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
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
};

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL) => {
      if (String(input) === "/api/world") {
        return new Response(JSON.stringify(world), { status: 200 });
      }
      if (String(input) === "/api/agent/stage") {
        return new Response(JSON.stringify(stageResult), { status: 200 });
      }
      return new Response("not found", { status: 404 });
    }),
  );
});

describe("App", () => {
  it("renders the timeline and expandable stage details", async () => {
    render(<App />);

    expect(screen.getByText("阶段循环、路由和前端展示已接通")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("evening 阶段")).toBeInTheDocument());
    expect(screen.getByText("Elara 在 evening 选择和玩家交流。")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /evening 阶段/ }));
    expect(screen.getByText("角色结果")).toBeInTheDocument();
    expect(screen.getByText("Elara")).toBeInTheDocument();
  });
});
