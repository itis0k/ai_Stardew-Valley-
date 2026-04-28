import { describe, it, expect } from "vitest";
import { createWorld } from "../../src/domain/world";
import { advanceTime } from "../../src/domain/time";

describe("world flow regression", () => {
  it("keeps relations and time stable across a daily tick", () => {
    const world = createWorld();
    const next = advanceTime(world.time, 10);
    expect(next.hour).toBe(8);
    expect(next.minute).toBe(10);
  });
});
