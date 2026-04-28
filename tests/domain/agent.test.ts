import { describe, it, expect } from "vitest";
import { decideAction } from "../../src/domain/agent";

describe("decideAction", () => {
  it("prefers socializing when trust is high", () => {
    const action = decideAction({
      character: { id: "mira", name: "Mira", role: "librarian", personality: "curious", schedule: ["library"] },
      worldTime: { day: 1, hour: 18, minute: 0 },
      relation: { affection: 10, trust: 8, familiarity: 6 },
    });
    expect(action.kind).toBe("talk");
  });
});
