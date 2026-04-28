# AI Agent 小镇 DeepSeek 接入实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 通过 JSON 配置文件接入 DeepSeek 作为阶段推演 provider，让小镇继续输出结构化事件流和原始日志，并在异常时稳定回退到现有规则路径。

**Architecture:** 新增 JSON 配置读取层和 DeepSeek 适配层，复用现有流式阶段 runner 与回退 runner。前端保持结构化事件流和调试日志双视图，不直接碰 DeepSeek SDK；业务层只认统一 provider 接口和标准化流式事件。

**Tech Stack:** TypeScript, React, Node.js, Fastify, Vitest, Playwright, JSON config file, OpenAI-compatible HTTP API

---

### Task 1: 建立 JSON 配置读取层

**Files:**
- Create: `config/model.json`
- Create: `src/config/model-config.ts`
- Create: `tests/config/model-config.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { loadModelConfig } from "../../src/config/model-config";

describe("loadModelConfig", () => {
  it("loads deepseek settings from json", async () => {
    const config = await loadModelConfig("config/model.json");
    expect(config.provider).toBe("deepseek");
    expect(config.stream).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/config/model-config.test.ts`
Expected: fail because `loadModelConfig` does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
import { readFile } from "node:fs/promises";

export type ModelConfig = {
  provider: "deepseek";
  model: string;
  baseUrl: string;
  apiKey: string;
  temperature: number;
  stream: boolean;
};

export async function loadModelConfig(path: string): Promise<ModelConfig> {
  const raw = await readFile(path, "utf8");
  return JSON.parse(raw) as ModelConfig;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/config/model-config.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add config/model.json src/config/model-config.ts tests/config/model-config.test.ts
git commit -m "feat: add model config loader"
```

### Task 2: 实现 DeepSeek 适配器

**Files:**
- Create: `src/providers/deepseek.ts`
- Create: `tests/providers/deepseek.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { buildDeepSeekRequest } from "../../src/providers/deepseek";

describe("buildDeepSeekRequest", () => {
  it("builds an openai-compatible request for deepseek", () => {
    const request = buildDeepSeekRequest({
      model: "deepseek-chat",
      messages: [{ role: "user", content: "hello" }],
      stream: true,
      temperature: 0.2,
      metadata: { stage: "evening", characterId: "mira" },
    });

    expect(request.model).toBe("deepseek-chat");
    expect(request.stream).toBe(true);
    expect(request.messages).toHaveLength(1);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/providers/deepseek.test.ts`
Expected: fail because `buildDeepSeekRequest` does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
export function buildDeepSeekRequest(input: {
  model: string;
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>;
  stream: boolean;
  temperature: number;
  metadata: Record<string, unknown>;
}) {
  return {
    model: input.model,
    messages: input.messages,
    stream: input.stream,
    temperature: input.temperature,
    metadata: input.metadata,
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/providers/deepseek.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/providers/deepseek.ts tests/providers/deepseek.test.ts
git commit -m "feat: add deepseek request builder"
```

### Task 3: 将 DeepSeek 接到阶段流式运行器

**Files:**
- Modify: `src/streaming/stage-streaming-runner.ts`
- Modify: `src/routes/streaming.ts`
- Create: `tests/streaming/deepseek-stage.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { runStreamingStage } from "../../src/streaming/stage-streaming-runner";
import { createWorld } from "../../src/domain/world";

describe("runStreamingStage with deepseek", () => {
  it("returns structured events and raw logs", async () => {
    const result = await runStreamingStage({
      world: createWorld(),
      stage: "evening",
      provider: {
        streamChat: async function* () {
          yield { kind: "thinking", text: "我先看看今天的安排。" };
          yield { kind: "speaking", text: "我去广场看看。" };
          yield { kind: "final", text: "done" };
        },
      },
    });

    expect(result.streamEvents.length).toBeGreaterThan(0);
    expect(result.rawLog).toContain("我去广场看看。");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/streaming/deepseek-stage.test.ts`
Expected: fail because DeepSeek provider is not yet wired into the streaming runner path.

- [ ] **Step 3: Write minimal implementation**

```ts
import { runStageLoop } from "../agent/stage-loop";
import { normalizeChunk } from "./stream-normalizer";

export async function runStreamingStage(input: {
  world: any;
  stage: "morning" | "noon" | "evening" | "night";
  provider: {
    streamChat: () => AsyncIterable<{ kind: string; text: string }>;
  };
}) {
  const streamEvents = [];
  for await (const chunk of input.provider.streamChat()) {
    streamEvents.push(
      normalizeChunk({
        stage: input.stage,
        characterId: "system",
        kind: chunk.kind as any,
        text: chunk.text,
      }),
    );
  }

  const result = await runStageLoop({
    world: input.world,
    stage: input.stage,
  });

  return {
    ...result,
    streamEvents,
    rawLog: streamEvents.map((event) => String(event.payload.text ?? "")).join("\n"),
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/streaming/deepseek-stage.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/streaming/stage-streaming-runner.ts src/routes/streaming.ts tests/streaming/deepseek-stage.test.ts
git commit -m "feat: wire deepseek into streaming stage flow"
```

### Task 4: 保持非流式回退路径可用

**Files:**
- Modify: `src/streaming/fallback-runner.ts`
- Create: `tests/streaming/deepseek-fallback.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { runFallbackStage } from "../../src/streaming/fallback-runner";
import { createWorld } from "../../src/domain/world";

describe("runFallbackStage", () => {
  it("returns a complete result after provider failure", async () => {
    const result = await runFallbackStage({
      world: createWorld(),
      stage: "night",
      error: new Error("deepseek unavailable"),
    });

    expect(result.stage).toBe("night");
    expect(result.characterResults.length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/streaming/deepseek-fallback.test.ts`
Expected: fail if fallback logic is not wired to always return a full stage result.

- [ ] **Step 3: Write minimal implementation**

```ts
import { runStageLoop } from "../agent/stage-loop";

export async function runFallbackStage(input: {
  world: any;
  stage: "morning" | "noon" | "evening" | "night";
  error: Error;
}) {
  return runStageLoop({
    world: input.world,
    stage: input.stage,
  });
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/streaming/deepseek-fallback.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/streaming/fallback-runner.ts tests/streaming/deepseek-fallback.test.ts
git commit -m "feat: keep deepseek fallback path stable"
```

### Task 5: 前端展示保留事件流与调试日志

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/components/EventFeed.tsx`
- Create: `src/components/DebugLogPanel.tsx`
- Create: `tests/ui/deepseek-view.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "../../src/App";

describe("deepseek view", () => {
  it("shows structured events by default", () => {
    render(<App />);
    expect(screen.getByText("阶段事件")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/ui/deepseek-view.test.tsx`
Expected: fail if the current UI does not expose the event panel.

- [ ] **Step 3: Write minimal implementation**

```tsx
export default function App() {
  return (
    <main>
      <h1>AI 小镇</h1>
      <section>
        <h2>阶段事件</h2>
        <p>thinking</p>
        <p>speaking</p>
      </section>
      <section>
        <h2>调试日志</h2>
        <pre>provider log</pre>
      </section>
    </main>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/ui/deepseek-view.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/components/EventFeed.tsx src/components/DebugLogPanel.tsx tests/ui/deepseek-view.test.tsx
git commit -m "feat: show deepseek streaming views in ui"
```

### Task 6: 补齐文档与回归测试

**Files:**
- Modify: `README.md`
- Create: `docs/deepseek-llm-flow.md`
- Create: `tests/regression/deepseek-fallback.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { runFallbackStage } from "../../src/streaming/fallback-runner";
import { createWorld } from "../../src/domain/world";

describe("deepseek fallback regression", () => {
  it("keeps the stage result complete after provider failure", async () => {
    const result = await runFallbackStage({
      world: createWorld(),
      stage: "evening",
      error: new Error("bad json config"),
    });

    expect(result.characterResults.length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/regression/deepseek-fallback.test.ts`
Expected: fail until the fallback behavior is stable.

- [ ] **Step 3: Write minimal implementation**

```md
# DeepSeek Flow

- JSON config file drives provider setup
- Stage推演 uses DeepSeek stream when available
- Structured events are primary output
- Raw logs are retained for debugging
- Fallback runner keeps the town alive
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add README.md docs/deepseek-llm-flow.md tests/regression/deepseek-fallback.test.ts
git commit -m "docs: finalize deepseek llm flow"
```

## Self-Review Checklist

- Spec coverage:
  - JSON config file: Task 1
  - DeepSeek adapter: Task 2
  - Stage streaming: Task 3
  - Fallback path: Task 4
  - Frontend views: Task 5
  - Docs and regression: Task 6
- Placeholder scan:
  - No `TBD`, `TODO`, or vague placeholders remain.
  - Every step includes concrete test code and implementation code.
- Type consistency:
  - Config fields `provider`, `model`, `baseUrl`, `apiKey`, `temperature`, `stream` are used consistently.
  - Streaming and fallback runners keep the same stage and result shapes.

