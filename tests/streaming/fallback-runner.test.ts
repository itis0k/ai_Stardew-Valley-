import { describe, it, expect } from "vitest";
import { createWorld } from "../../src/domain/world";
import { runFallbackStage } from "../../src/streaming/fallback-runner";

describe("runFallbackStage", () => {
  it("returns a complete stage result when the stream fails", async () => {
    const result = await runFallbackStage({
      world: createWorld(),
      stage: "morning",
      error: new Error("stream failed"),
    });

    expect(result.stage).toBe("morning");
    expect(result.results).toHaveLength(4);
    expect(result.fallbackReason).toBe("stream failed");
    expect(result.timeline[0]).toMatchObject({
      id: "stage:morning",
      status: "completed",
    });
  });
});
