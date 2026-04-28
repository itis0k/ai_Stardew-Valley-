import { describe, expect, it, vi } from "vitest";
import { buildDeepSeekRequest, createDeepSeekChatCompletion } from "../../src/providers/deepseek";

describe("buildDeepSeekRequest", () => {
  it("builds a DeepSeek-compatible payload", () => {
    const request = buildDeepSeekRequest(
      {
        model: "deepseek-chat",
        temperature: 0.6,
        stream: true,
      },
      [{ role: "user", content: "hello" }],
    );

    expect(request).toEqual({
      model: "deepseek-chat",
      messages: [{ role: "user", content: "hello" }],
      temperature: 0.6,
      stream: true,
    });
  });
});

describe("createDeepSeekChatCompletion", () => {
  it("posts the request to the DeepSeek chat completions endpoint", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("ok", { status: 200 }));
    const config = {
      provider: "deepseek",
      model: "deepseek-chat",
      baseUrl: "https://api.deepseek.com/",
      apiKey: "test-key",
      temperature: 0.2,
      stream: false,
    } as const;

    const response = await createDeepSeekChatCompletion(config, [{ role: "user", content: "hi" }], fetchImpl as typeof fetch);

    expect(fetchImpl).toHaveBeenCalledWith("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer test-key",
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [{ role: "user", content: "hi" }],
        temperature: 0.2,
        stream: false,
      }),
    });
    expect(response.status).toBe(200);
  });
});
