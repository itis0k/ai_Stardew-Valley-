export type OpenAIMessageRole = "system" | "user" | "assistant" | "tool";

export type OpenAIMessage = {
  role: OpenAIMessageRole;
  content: string;
};

export type OpenAIRequestMetadata = Record<string, unknown>;

export type OpenAICompatibleRequest = {
  model: string;
  messages: OpenAIMessage[];
  stream: boolean;
  temperature: number;
  metadata: OpenAIRequestMetadata;
};

export function buildOpenAIRequest(input: OpenAICompatibleRequest): OpenAICompatibleRequest {
  return {
    model: input.model,
    messages: input.messages,
    stream: input.stream,
    temperature: input.temperature,
    metadata: input.metadata,
  };
}
