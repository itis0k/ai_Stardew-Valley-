import { describe, it, expect } from "vitest";
import { generateSpeech } from "../../src/agent/speech";

describe("generateSpeech", () => {
  it("generates a stable line from character and context", () => {
    const speech = generateSpeech({
      character: {
        name: "Mira",
        role: "librarian",
        personality: "curious",
      },
      context: {
        location: "library",
        mood: "calm",
        topic: "new books",
        memorySummary: "昨晚的读书会很热闹",
      },
    });

    expect(speech).toContain("Mira");
    expect(speech).toContain("好奇");
    expect(speech).toContain("library");
    expect(speech).toContain("昨晚的读书会很热闹");
  });

  it("falls back to a default line when the input is unusable", () => {
    const speech = generateSpeech({
      character: null,
      context: null,
    });

    expect(speech).toBe("居民（小镇成员），平静地说：今天先把眼前的事做好。");
  });
});

