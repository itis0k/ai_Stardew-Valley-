import { describe, it, expect } from "vitest";
import { app } from "../../src/server";

describe("streaming fallback regression", () => {
  it("keeps a complete stage payload available to the UI", async () => {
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
      result: expect.objectContaining({
        stage: "night",
        results: expect.any(Array),
      }),
    });
    expect(result.result.results.length).toBeGreaterThan(0);
  });
});
