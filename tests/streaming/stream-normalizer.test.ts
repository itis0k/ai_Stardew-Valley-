import { describe, expect, it } from "vitest";
import { normalizeChunk } from "../../src/streaming/stream-normalizer";

describe("normalizeChunk", () => {
  it("maps raw chunks to structured events", () => {
    const event = normalizeChunk({
      stage: "evening",
      characterId: "mira",
      kind: "delta",
      text: "我去广场看看。",
    });

    expect(event.type).toBe("speaking");
    expect(event.payload).toHaveProperty("text");
  });
});
