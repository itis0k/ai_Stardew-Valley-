import { describe, expect, it } from "vitest";
import { app } from "../../src/server";

describe("deepseek fallback regression", () => {
  it("keeps structured events and raw logs available after fallback", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/agent/stage-stream",
      payload: { stage: "night" },
    });

    const result = response.json();

    expect(response.statusCode).toBe(200);
    expect(result).toMatchObject({
      stage: "night",
      events: expect.arrayContaining([expect.objectContaining({ type: "final" })]),
      rawLog: expect.any(Array),
      result: expect.objectContaining({
        stage: "night",
        results: expect.any(Array),
      }),
    });
    expect(result.rawLog.length).toBeGreaterThan(0);
    expect(result.result.results.length).toBeGreaterThan(0);
  });
});
