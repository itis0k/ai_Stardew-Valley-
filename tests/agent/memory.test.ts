import { describe, it, expect } from "vitest";
import { summarizeTownMemory } from "../../src/agent/memory";

describe("summarizeTownMemory", () => {
  it("summarizes the main events into a readable memory note", () => {
    const summary = summarizeTownMemory({
      townName: "Agent Town",
      events: [
        {
          kind: "shared-task",
          participants: ["elara", "noah"],
          location: "square",
          summary: "一起修好了喷水池",
        },
        {
          kind: "conversation",
          participants: ["mira"],
          location: "library",
          summary: "讨论了下一场读书会",
        },
      ],
    });

    expect(summary).toContain("Agent Town的记忆摘要");
    expect(summary).toContain("shared-task");
    expect(summary).toContain("elara");
    expect(summary).toContain("一起修好了喷水池");
  });

  it("falls back to a stable default summary when there are no events", () => {
    const summary = summarizeTownMemory({
      townName: "Agent Town",
      events: [],
    });

    expect(summary).toBe("Agent Town：今天镇上很平静，没有留下特别值得记录的事情。");
  });
});
