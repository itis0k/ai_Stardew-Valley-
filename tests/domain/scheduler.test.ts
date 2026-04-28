import { describe, it, expect } from "vitest";
import { advanceTime } from "../../src/domain/time";

describe("advanceTime", () => {
  it("advances by 10 minutes and rolls hours", () => {
    expect(advanceTime({ day: 1, hour: 8, minute: 50 }, 20)).toEqual({ day: 1, hour: 9, minute: 10 });
  });
});
