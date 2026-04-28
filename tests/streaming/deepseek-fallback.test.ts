import { describe, it, expect } from "vitest";
import { createWorld } from "../../src/domain/world";
import { runFallbackStage } from "../../src/streaming/fallback-runner";

describe("deepseek fallback runner", () => {
  it("keeps the stage result available when streaming fails", async () => {
    const result = await runFallbackStage({
      world: createWorld(),
      stage: "morning",
      error: new Error("deepseek unavailable"),
    });

    expect(result.stage).toBe("morning");
    expect(result.results).toHaveLength(4);
    expect(result.fallbackReason).toBe("deepseek unavailable");
    expect(result.timeline[0]).toMatchObject({
      id: "stage:morning",
      status: "completed",
    });
  });
});
