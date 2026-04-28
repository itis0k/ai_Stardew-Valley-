export function getPythonAgentUrl() {
  return process.env.PYTHON_AGENT_URL ?? "http://127.0.0.1:8001";
}

