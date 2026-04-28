import { describe, it, expect } from "vitest";
import { normalizeAgentOutput } from "../../src/agent/types";

describe("normalizeAgentOutput", () => {
  it("keeps structured action fields and fills defaults", () => {
    const output = normalizeAgentOutput({
      action: "go_to_square",
      target: "square",
      speech: "我去广场看看。",
    });

    expect(output.action).toBe("go_to_square");
    expect(output.target).toBe("square");
    expect(output.participants).toEqual([]);
    expect(output.confidence).toBe(0.5);
  });
});
