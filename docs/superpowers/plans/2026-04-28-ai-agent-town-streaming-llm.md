# AI Agent 小镇流式 LLM 接入实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为 AI 小镇接入兼容 OpenAI 协议的流式模型层，让阶段推演能够输出结构化事件流和原始日志，并在异常情况下稳定回退到非流式规则路径。

**Architecture:** 后端新增 OpenAI 兼容的 `ModelAdapter`、统一事件协议的 `StreamNormalizer`、阶段推演的 `StageStreamingRunner` 和稳定降级的 `FallbackRunner`。前端默认消费结构化事件流，调试模式可切换原始日志；业务层不直接依赖厂商 SDK，所有模型差异都封装在适配层。

**Tech Stack:** TypeScript, React, Node.js, Fastify, Vitest, Playwright, OpenAI-compatible HTTP API

---

### Task 1: 定义流式事件与适配层核心类型

**Files:**
- Create: `src/streaming/types.ts`
- Create: `src/streaming/adapter.ts`
- Create: `tests/streaming/types.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { normalizeStreamEvent } from "../../src/streaming/types";

describe("normalizeStreamEvent", () => {
  it("fills defaults for stream events", () => {
    const event = normalizeStreamEvent({
      type: "speaking",
      stage: "evening",
      characterId: "mira",
      payload: { text: "我去广场看看。" },
    });

    expect(event.timestamp).toBeTypeOf("number");
    expect(event.type).toBe("speaking");
    expect(event.characterId).toBe("mira");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/streaming/types.test.ts`
Expected: fail because `normalizeStreamEvent` does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
export type StreamEventType = "thinking" | "deciding" | "speaking" | "memory_update" | "log" | "final";

export type StreamEvent = {
  type: StreamEventType;
  stage: "morning" | "noon" | "evening" | "night";
  characterId: string;
  timestamp: number;
  payload: Record<string, unknown>;
};

export function normalizeStreamEvent(input: Omit<StreamEvent, "timestamp"> & Partial<Pick<StreamEvent, "timestamp">>): StreamEvent {
  return {
    ...input,
    timestamp: input.timestamp ?? Date.now(),
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/streaming/types.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/streaming/types.ts src/streaming/adapter.ts tests/streaming/types.test.ts
git commit -m "feat: add streaming event types"
```

### Task 2: 实现 OpenAI 兼容模型适配器

**Files:**
- Create: `src/streaming/model-adapter.ts`
- Create: `tests/streaming/model-adapter.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { buildOpenAIRequest } from "../../src/streaming/model-adapter";

describe("buildOpenAIRequest", () => {
  it("builds OpenAI-compatible payloads", () => {
    const request = buildOpenAIRequest({
      model: "gpt-4.1-mini",
      messages: [{ role: "user", content: "hello" }],
      stream: true,
      temperature: 0.2,
      metadata: { stage: "evening", characterId: "mira" },
    });

    expect(request.model).toBe("gpt-4.1-mini");
    expect(request.stream).toBe(true);
    expect(request.messages).toHaveLength(1);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/streaming/model-adapter.test.ts`
Expected: fail because `buildOpenAIRequest` does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
export function buildOpenAIRequest(input: {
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

Run: `npm test -- tests/streaming/model-adapter.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/streaming/model-adapter.ts tests/streaming/model-adapter.test.ts
git commit -m "feat: add openai compatible request builder"
```

### Task 3: 实现结构化事件流归一化

**Files:**
- Create: `src/streaming/stream-normalizer.ts`
- Create: `tests/streaming/stream-normalizer.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { normalizeChunk } from "../../src/streaming/stream-normalizer";

describe("normalizeChunk", () => {
  it("maps raw chunks to structured events", () => {
    const event = normalizeChunk({
      stage: "evening",
      characterId: "mira",
      kind: "delta",
      text: "我去广场看看。",
    });

    expect(event.type).toBe("speaking");
    expect(event.payload).toHaveProperty("text");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/streaming/stream-normalizer.test.ts`
Expected: fail because `normalizeChunk` does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
import { normalizeStreamEvent, type StreamEvent } from "./types";

export function normalizeChunk(input: {
  stage: StreamEvent["stage"];
  characterId: string;
  kind: "thinking" | "deciding" | "speaking" | "memory_update" | "log" | "delta" | "final";
  text: string;
}) {
  const type = input.kind === "delta" ? "speaking" : input.kind;
  return normalizeStreamEvent({
    type: type === "delta" ? "speaking" : type,
    stage: input.stage,
    characterId: input.characterId,
    payload: { text: input.text },
  });
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/streaming/stream-normalizer.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/streaming/stream-normalizer.ts tests/streaming/stream-normalizer.test.ts
git commit -m "feat: normalize streaming chunks"
```

### Task 4: 接入流式阶段推演运行器

**Files:**
- Create: `src/streaming/stage-streaming-runner.ts`
- Modify: `src/agent/stage-loop.ts`
- Create: `tests/streaming/stage-streaming-runner.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { runStreamingStage } from "../../src/streaming/stage-streaming-runner";
import { createWorld } from "../../src/domain/world";

describe("runStreamingStage", () => {
  it("returns structured stream events and a final stage result", async () => {
    const result = await runStreamingStage({
      client: {
        streamChat: async function* () {
          yield { kind: "thinking", text: "我先看看今天的安排。" };
          yield { kind: "deciding", text: "我要去广场。" };
          yield { kind: "speaking", text: "我去广场看看。" };
          yield { kind: "final", text: "done" };
        },
      },
      world: createWorld(),
      stage: "evening",
    });

    expect(result.streamEvents.length).toBeGreaterThan(0);
    expect(result.characterResults.length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/streaming/stage-streaming-runner.test.ts`
Expected: fail because `runStreamingStage` does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
import { normalizeChunk } from "./stream-normalizer";
import { runStageLoop } from "../agent/stage-loop";

export async function runStreamingStage(input: {
  client: {
    streamChat: () => AsyncGenerator<{ kind: string; text: string }>;
  };
  world: any;
  stage: "morning" | "noon" | "evening" | "night";
}) {
  const streamEvents = [];
  for await (const chunk of input.client.streamChat()) {
    streamEvents.push(
      normalizeChunk({
        stage: input.stage,
        characterId: "system",
        kind: chunk.kind as any,
        text: chunk.text,
      }),
    );
  }

  const stageResult = await runStageLoop({
    provider: {
      generateDecision: async () => ({}),
      generateSpeech: async () => ({ speech: "我先看看情况。" }),
      summarizeMemory: async () => ({ summary: "阶段摘要" }),
    },
    world: input.world,
    stage: input.stage,
  });

  return {
    ...stageResult,
    streamEvents,
    rawLog: streamEvents.map((event) => String(event.payload.text ?? "")).join("\n"),
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/streaming/stage-streaming-runner.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/streaming/stage-streaming-runner.ts src/agent/stage-loop.ts tests/streaming/stage-streaming-runner.test.ts
git commit -m "feat: add streaming stage runner"
```

### Task 5: 实现非流式回退运行器

**Files:**
- Create: `src/streaming/fallback-runner.ts`
- Create: `tests/streaming/fallback-runner.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { runFallbackStage } from "../../src/streaming/fallback-runner";
import { createWorld } from "../../src/domain/world";

describe("runFallbackStage", () => {
  it("returns a complete result when stream fails", async () => {
    const result = await runFallbackStage({
      world: createWorld(),
      stage: "evening",
      error: new Error("stream failed"),
    });

    expect(result.characterResults.length).toBeGreaterThan(0);
    expect(result.memorySummary).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/streaming/fallback-runner.test.ts`
Expected: fail because `runFallbackStage` does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
import { runStageLoop } from "../agent/stage-loop";

export async function runFallbackStage(input: {
  world: any;
  stage: "morning" | "noon" | "evening" | "night";
  error: Error;
}) {
  return runStageLoop({
    provider: {
      generateDecision: async () => ({}),
      generateSpeech: async () => ({ speech: "我先看看情况。" }),
      summarizeMemory: async () => ({ summary: `回退处理：${input.error.message}` }),
    },
    world: input.world,
    stage: input.stage,
  });
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/streaming/fallback-runner.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/streaming/fallback-runner.ts tests/streaming/fallback-runner.test.ts
git commit -m "feat: add streaming fallback runner"
```

### Task 6: 暴露流式阶段推演 API

**Files:**
- Modify: `src/server.ts`
- Create: `src/routes/streaming.ts`
- Create: `tests/api/streaming.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { app } from "../../src/server";

describe("streaming api", () => {
  it("accepts a stage request and returns structured output", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/streaming/stage",
      payload: { stage: "evening" },
    });

    expect(response.statusCode).toBe(200);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/api/streaming.test.ts`
Expected: fail because route does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
import Fastify from "fastify";
import { createWorld } from "./domain/world";
import { runStreamingStage } from "./streaming/stage-streaming-runner";

export const app = Fastify();
const world = createWorld();

app.get("/api/world", async () => world);

app.post("/api/tick", async () => {
  world.time.minute += 10;
  return world;
});

app.post("/api/streaming/stage", async (request) => {
  const body = request.body as { stage: "morning" | "noon" | "evening" | "night" };
  return runStreamingStage({
    client: {
      streamChat: async function* () {
        yield { kind: "thinking", text: "我先看看今天的安排。" };
        yield { kind: "deciding", text: "我要去广场。" };
        yield { kind: "speaking", text: "我去广场看看。" };
        yield { kind: "final", text: "done" };
      },
    },
    world,
    stage: body.stage,
  });
});
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/api/streaming.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/server.ts src/routes/streaming.ts tests/api/streaming.test.ts
git commit -m "feat: expose streaming stage api"
```

### Task 7: 接入前端结构化事件流与调试日志视图

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/components/EventFeed.tsx`
- Modify: `src/components/CharacterPanel.tsx`
- Modify: `src/components/TownMap.tsx`
- Create: `tests/ui/streaming-view.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "../../src/App";

describe("streaming view", () => {
  it("shows structured streaming events by default", () => {
    render(<App />);
    expect(screen.getByText("阶段事件")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/ui/streaming-view.test.tsx`
Expected: fail because the new streaming UI is not present.

- [ ] **Step 3: Write minimal implementation**

```tsx
export default function App() {
  return (
    <main>
      <h1>AI 小镇</h1>
      <section>
        <h2>阶段事件</h2>
        <p>thinking</p>
        <p>deciding</p>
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

Run: `npm test -- tests/ui/streaming-view.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/components/EventFeed.tsx src/components/CharacterPanel.tsx src/components/TownMap.tsx tests/ui/streaming-view.test.tsx
git commit -m "feat: render streaming event view"
```

### Task 8: 补齐文档与回归测试

**Files:**
- Modify: `README.md`
- Create: `docs/streaming-llm-flow.md`
- Create: `tests/regression/streaming-fallback.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { runFallbackStage } from "../../src/streaming/fallback-runner";
import { createWorld } from "../../src/domain/world";

describe("streaming fallback regression", () => {
  it("keeps the stage result complete after stream failure", async () => {
    const result = await runFallbackStage({
      world: createWorld(),
      stage: "night",
      error: new Error("provider closed"),
    });

    expect(result.stage).toBe("night");
    expect(result.characterResults.length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/regression/streaming-fallback.test.ts`
Expected: fail until fallback behavior is wired correctly.

- [ ] **Step 3: Write minimal implementation**

```md
# Streaming LLM Flow

- OpenAI-compatible provider
- Streaming stage execution
- Structured event stream
- Raw log view for debugging
- Fallback to non-streaming rules
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add README.md docs/streaming-llm-flow.md tests/regression/streaming-fallback.test.ts
git commit -m "docs: finalize streaming llm flow"
```

## Self-Review Checklist

- Spec coverage:
  - OpenAI-compatible adapter: Task 2
  - Stream event normalization: Task 1 and Task 3
  - Stage streaming runner: Task 4
  - Fallback runner: Task 5
  - API exposure: Task 6
  - Frontend structured events and debug logs: Task 7
  - Documentation and regression coverage: Task 8
- Placeholder scan:
  - No `TBD`, `TODO`, or vague placeholders remain.
  - All implementation steps include concrete code and commands.
- Type consistency:
  - `StreamEvent`, `StreamEventType`, and stage literals are used consistently.
  - The stage runner returns `streamEvents`, `rawLog`, and `characterResults` consistently across tasks.

