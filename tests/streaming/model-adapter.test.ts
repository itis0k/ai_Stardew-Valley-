import { describe, expect, it } from "vitest";
import { buildOpenAIRequest } from "../../src/streaming/model-adapter";

describe("buildOpenAIRequest", () => {
  it("builds OpenAI-compatible payloads", () => {
    const request = buildOpenAIRequest({
      model: "gpt-4.1-mini",
      messages: [{ role: "user", content: "hello" }],
      stream: true,
      temperature: 0.2,
      metadata: { stage: "evening", characterId: "mira" },
    });

    expect(request.model).toBe("gpt-4.1-mini");
    expect(request.stream).toBe(true);
    expect(request.messages).toHaveLength(1);
  });
});
