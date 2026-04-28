import { describe, it, expect } from "vitest";
import { app } from "../../src/server";

describe("python agent api bridge", () => {
  it("returns a stage result even when python is unavailable", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/agent/stage-stream",
      payload: { stage: "evening" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toHaveProperty("result");
  });
});
