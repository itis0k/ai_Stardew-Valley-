import { describe, it, expect } from "vitest";
import { app } from "../../src/server";

describe("streaming api", () => {
  it("returns structured event flow and debug logs", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/agent/stage-stream",
      payload: { stage: "evening" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      stage: "evening",
      events: expect.arrayContaining([
        expect.objectContaining({ type: "thinking" }),
        expect.objectContaining({ type: "deciding" }),
        expect.objectContaining({ type: "speaking" }),
        expect.objectContaining({ type: "memory_update" }),
        expect.objectContaining({ type: "final" }),
      ]),
      rawLog: expect.arrayContaining([expect.stringContaining("Elara")]),
      result: expect.objectContaining({
        stage: "evening",
      }),
    });
  });
});
