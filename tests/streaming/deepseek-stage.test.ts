import { describe, it, expect } from "vitest";
import { createWorld } from "../../src/domain/world";
import { runStreamingStage } from "../../src/streaming/stage-streaming-runner";

describe("deepseek stage streaming", () => {
  it("preserves event order and raw logs from the streamed chunks", async () => {
    const result = await runStreamingStage({
      world: createWorld(),
      stage: "evening",
      async *streamChat() {
        yield { kind: "thinking", text: "先看一眼当前局势。" };
        yield { kind: "deciding", text: "准备去广场。" };
        yield { kind: "speaking", text: "我去广场看看。" };
      },
    });

    expect(result.stage).toBe("evening");
    expect(result.streamEvents).toEqual([
      { stage: "evening", index: 0, kind: "thinking", text: "先看一眼当前局势。" },
      { stage: "evening", index: 1, kind: "deciding", text: "准备去广场。" },
      { stage: "evening", index: 2, kind: "speaking", text: "我去广场看看。" },
    ]);
    expect(result.rawLog).toBe("先看一眼当前局势。\n准备去广场。\n我去广场看看。");
    expect(result.results).toHaveLength(4);
  });
});
