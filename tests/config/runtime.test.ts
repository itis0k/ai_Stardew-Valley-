import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { getPythonAgentUrl } from "../../src/config/runtime";

describe("getPythonAgentUrl", () => {
  const original = process.env.PYTHON_AGENT_URL;

  beforeEach(() => {
    delete process.env.PYTHON_AGENT_URL;
  });

  afterEach(() => {
    process.env.PYTHON_AGENT_URL = original;
  });

  it("falls back to localhost when env is not set", () => {
    expect(getPythonAgentUrl()).toBe("http://127.0.0.1:8001");
  });

  it("uses the configured url when env is set", () => {
    process.env.PYTHON_AGENT_URL = "http://10.0.0.2:8001";
    expect(getPythonAgentUrl()).toBe("http://10.0.0.2:8001");
  });
});
