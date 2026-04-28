import { describe, it, expect } from "vitest";
import { decideAgentAction } from "../../src/agent/decision";

describe("decideAgentAction", () => {
  it("falls back to talk when trust is high", async () => {
    const result = await decideAgentAction({
      provider: {
        generateDecision: async () => {
          throw new Error("offline");
        },
      },
      character: {
        id: "mira",
        name: "Mira",
        role: "librarian",
        personality: "curious",
        schedule: ["library", "square", "home"],
      },
      stage: "evening",
      worldState: {
        time: { day: 1, hour: 18, minute: 0 },
        location: "square",
        activeEvents: [],
      },
      relation: { affection: 10, trust: 8, familiarity: 6 },
      memory: ["傍晚广场发生了一次愉快的交谈。"],
    });

    expect(result.action).toBe("talk");
    expect(result.target).toBe("player");
  });
});
