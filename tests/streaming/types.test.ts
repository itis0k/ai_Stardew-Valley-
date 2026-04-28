import { describe, expect, it } from "vitest";
import { normalizeStreamEvent } from "../../src/streaming/types";

describe("normalizeStreamEvent", () => {
  it("fills defaults for stream events", () => {
    const event = normalizeStreamEvent({
      type: "speaking",
      stage: "evening",
      characterId: "mira",
      payload: { text: "我去广场看看。" },
    });

    expect(event.timestamp).toBeTypeOf("number");
    expect(event.type).toBe("speaking");
    expect(event.characterId).toBe("mira");
  });
});
