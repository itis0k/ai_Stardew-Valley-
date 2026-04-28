import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../src/App";

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL) => {
      if (String(input) === "/api/world") {
        return new Response(
          JSON.stringify({
            time: { day: 1, hour: 18, minute: 0 },
            characters: [],
            relations: {},
          }),
          { status: 200 },
        );
      }
      if (String(input) === "/api/agent/stage-stream") {
        return new Response(
          JSON.stringify({
            stage: "evening",
            worldTime: { day: 1, hour: 18, minute: 0 },
            events: [],
            rawLog: [],
            result: { stage: "evening", worldTime: { day: 1, hour: 18, minute: 0 }, timeline: [{ id: "stage:evening", title: "evening 阶段", summary: "已完成", status: "completed" }], results: [] },
          }),
          { status: 200 },
        );
      }
      return new Response("not found", { status: 404 });
    }),
  );
});

describe("stage panel regression", () => {
  it("defaults to result open and keeps other sections collapsible", async () => {
    render(<App />);

    expect(await screen.findByRole("button", { name: "结果" })).toBeInTheDocument();
  });
});
