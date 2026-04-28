import { describe, it, expect } from "vitest";
import { scheduleDailyEvent } from "../../src/domain/events";

describe("scheduleDailyEvent", () => {
  it("creates a visible collaboration event when two characters share a task", () => {
    const event = scheduleDailyEvent({
      kind: "shared-task",
      participants: ["elara", "noah"],
      location: "square",
    });
    expect(event.visibility).toBe("public");
    expect(event.kind).toBe("shared-task");
  });
});
