import { describe, it, expect } from "vitest";
import { createWorld } from "../../src/domain/world";

describe("createWorld", () => {
  it("creates a world with time, characters, and relations", () => {
    const world = createWorld();
    expect(world.time.day).toBe(1);
    expect(world.characters).toHaveLength(4);
    expect(world.relations["player:elara"]).toBeDefined();
  });
});
