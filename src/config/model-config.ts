import { readFile } from "node:fs/promises";

export type ModelConfig = {
  provider: string;
  model: string;
  baseUrl: string;
  apiKey: string;
  temperature: number;
  stream: boolean;
};

export const defaultModelConfigPath = new URL("../../config/model.json", import.meta.url);

function assertModelConfig(value: unknown): asserts value is ModelConfig {
  if (!value || typeof value !== "object") {
    throw new Error("Invalid model config: expected an object.");
  }

  const config = value as Record<string, unknown>;
  const requiredKeys: Array<keyof ModelConfig> = ["provider", "model", "baseUrl", "apiKey", "temperature", "stream"];

  for (const key of requiredKeys) {
    if (!(key in config)) {
      throw new Error(`Invalid model config: missing ${key}.`);
    }
  }

  if (typeof config.provider !== "string") throw new Error("Invalid model config: provider must be a string.");
  if (typeof config.model !== "string") throw new Error("Invalid model config: model must be a string.");
  if (typeof config.baseUrl !== "string") throw new Error("Invalid model config: baseUrl must be a string.");
  if (typeof config.apiKey !== "string") throw new Error("Invalid model config: apiKey must be a string.");
  if (typeof config.temperature !== "number") throw new Error("Invalid model config: temperature must be a number.");
  if (typeof config.stream !== "boolean") throw new Error("Invalid model config: stream must be a boolean.");
}

export async function readModelConfig(path: string | URL = defaultModelConfigPath): Promise<ModelConfig> {
  const raw = await readFile(path, "utf8");
  const parsed = JSON.parse(raw) as unknown;
  assertModelConfig(parsed);
  return parsed;
}
