import type { ModelConfig } from "../config/model-config";

export type DeepSeekMessageRole = "system" | "user" | "assistant" | "tool";

export type DeepSeekMessage = {
  role: DeepSeekMessageRole;
  content: string;
};

export type DeepSeekRequest = {
  model: string;
  messages: DeepSeekMessage[];
  temperature: number;
  stream: boolean;
};

export function buildDeepSeekRequest(config: Pick<ModelConfig, "model" | "temperature" | "stream">, messages: DeepSeekMessage[]): DeepSeekRequest {
  return {
    model: config.model,
    messages,
    temperature: config.temperature,
    stream: config.stream,
  };
}

export async function createDeepSeekChatCompletion(
  config: ModelConfig,
  messages: DeepSeekMessage[],
  fetchImpl: typeof fetch = fetch,
) {
  const request = buildDeepSeekRequest(config, messages);
  const response = await fetchImpl(`${config.baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify(request),
  });

  return response;
}
