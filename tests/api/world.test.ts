import { describe, it, expect } from "vitest";
import { app } from "../../src/server";

describe("world api", () => {
  it("returns the world state", async () => {
    const response = await app.inject({ method: "GET", url: "/api/world" });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      time: { day: 1, hour: 8, minute: 0 },
      characters: expect.any(Array),
      relations: expect.any(Object),
    });
  });
});
