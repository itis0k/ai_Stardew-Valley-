import { describe, it, expect } from "vitest";
import { app } from "../../src/server";

describe("agent api", () => {
  it("returns stage loop results", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/agent/stage",
      payload: { stage: "evening" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      stage: "evening",
      timeline: [{ id: "stage:evening", status: "completed" }],
      results: expect.arrayContaining([
        expect.objectContaining({
          characterId: "elara",
          summary: expect.stringContaining("Elara"),
        }),
      ]),
    });
  });
});
