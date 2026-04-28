import { describe, it, expect } from "vitest";
import { createWorld } from "../../src/domain/world";
import { advanceTime } from "../../src/domain/time";
import { runStageLoop } from "../../src/agent/stage-loop";

describe("agent stage flow regression", () => {
  it("keeps world time advance separate from stage results", async () => {
    const world = createWorld();
    const nextTime = advanceTime(world.time, 10);
    const result = await runStageLoop({ world, stage: "morning" });

    expect(nextTime).toEqual({ day: 1, hour: 8, minute: 10 });
    expect(result.stage).toBe("morning");
    expect(result.results).toHaveLength(4);
    expect(result.timeline[0]).toMatchObject({ id: "stage:morning", status: "completed" });
  });
});
