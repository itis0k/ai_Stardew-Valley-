import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readModelConfig } from "../../src/config/model-config";

describe("readModelConfig", () => {
  it("reads and validates the JSON config", async () => {
    const dir = join(process.cwd(), "tmp-model-config-test");
    const file = join(dir, "model.json");

    await mkdir(dir, { recursive: true });
    await writeFile(
      file,
      JSON.stringify(
        {
          provider: "deepseek",
          model: "deepseek-chat",
          baseUrl: "https://api.deepseek.com",
          apiKey: "DEEPSEEK_API_KEY",
          temperature: 0.3,
          stream: false,
        },
        null,
        2,
      ),
    );

    const config = await readModelConfig(file);

    expect(config).toEqual({
      provider: "deepseek",
      model: "deepseek-chat",
      baseUrl: "https://api.deepseek.com",
      apiKey: "DEEPSEEK_API_KEY",
      temperature: 0.3,
      stream: false,
    });
  });
});
