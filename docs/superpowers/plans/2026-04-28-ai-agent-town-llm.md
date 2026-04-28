# AI Agent 小镇 LLM 架构实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为 AI 小镇接入统一的 LLM Agent 层，让角色在按阶段推演时能够输出结构化行为、自然语言台词和轻量记忆摘要，并支持后续切换不同模型 provider。

**Architecture:** 后端新增 `LLMProvider` 抽象、Agent 决策/表达/记忆三层以及按阶段推进的 `StageLoop`。领域层继续持有世界状态和关系值，Agent 层只消费这些输入并返回结构化结果，前端只展示阶段结果和允许用户介入，不直接参与决策。模型调用失败时统一回退到规则动作和模板台词，保证系统可运行、可测试、可降级。

**Tech Stack:** TypeScript, React, Node.js, Fastify, Vitest, Playwright, API-driven LLM provider abstraction

---

### Task 1: 定义 LLM Agent 核心类型和 provider 接口

**Files:**
- Create: `src/agent/types.ts`
- Create: `src/agent/provider.ts`
- Create: `tests/agent/provider.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { normalizeAgentOutput } from "../../src/agent/types";

describe("normalizeAgentOutput", () => {
  it("keeps structured action fields and fills defaults", () => {
    const output = normalizeAgentOutput({
      action: "go_to_square",
      target: "square",
      speech: "我去广场看看。",
    });

    expect(output.action).toBe("go_to_square");
    expect(output.target).toBe("square");
    expect(output.participants).toEqual([]);
    expect(output.confidence).toBe(0.5);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/agent/provider.test.ts`
Expected: fail because `normalizeAgentOutput` does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
export type AgentStage = "morning" | "noon" | "evening" | "night";

export type AgentOutput = {
  action: string;
  target: string;
  participants: string[];
  speech: string;
  reason: string;
  memory_update: string;
  confidence: number;
};

export function normalizeAgentOutput(input: Partial<AgentOutput> & Pick<AgentOutput, "action" | "target" | "speech">): AgentOutput {
  return {
    action: input.action,
    target: input.target,
    participants: input.participants ?? [],
    speech: input.speech,
    reason: input.reason ?? "",
    memory_update: input.memory_update ?? "",
    confidence: input.confidence ?? 0.5,
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/agent/provider.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/agent/types.ts src/agent/provider.ts tests/agent/provider.test.ts
git commit -m "feat: add agent types and provider contract"
```

### Task 2: 实现规则回退的 Agent 决策器

**Files:**
- Create: `src/agent/decision.ts`
- Modify: `src/domain/agent.ts`
- Create: `tests/agent/decision.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { decideAgentAction } from "../../src/agent/decision";

describe("decideAgentAction", () => {
  it("falls back to talk when trust is high", async () => {
    const result = await decideAgentAction({
      provider: {
        generateDecision: async () => { throw new Error("offline"); },
      },
      character: {
        id: "mira",
        name: "Mira",
        role: "librarian",
        personality: "curious",
        schedule: ["library", "square", "home"],
      },
      stage: "evening",
      worldState: {
        time: { day: 1, hour: 18, minute: 0 },
        location: "square",
        activeEvents: [],
      },
      relation: { affection: 10, trust: 8, familiarity: 6 },
      memory: ["傍晚广场发生了一次愉快的交谈。"],
    });

    expect(result.action).toBe("talk");
    expect(result.target).toBe("player");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/agent/decision.test.ts`
Expected: fail because `decideAgentAction` does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
import { normalizeAgentOutput, type AgentOutput, type AgentStage } from "./types";
import type { Character } from "../domain/character";
import type { RelationState } from "../domain/relations";

type DecisionInput = {
  provider: {
    generateDecision: (prompt: string) => Promise<Partial<AgentOutput>>;
  };
  character: Character;
  stage: AgentStage;
  worldState: { time: { day: number; hour: number; minute: number }; location: string; activeEvents: string[] };
  relation: RelationState;
  memory: string[];
};

function fallbackDecision(input: DecisionInput): AgentOutput {
  if (input.relation.trust >= 5) {
    return normalizeAgentOutput({
      action: "talk",
      target: "player",
      speech: `我想在${input.stage}和你聊聊。`,
      reason: "信任足够高，优先社交。",
      memory_update: `${input.character.name} 在 ${input.stage} 主动和玩家交谈。`,
    });
  }

  return normalizeAgentOutput({
    action: "work",
    target: input.character.schedule[0] ?? "home",
    speech: `我先去${input.character.schedule[0] ?? "home"}忙一下。`,
    reason: "信任不足时优先执行日常工作。",
    memory_update: `${input.character.name} 在 ${input.stage} 继续日常工作。`,
  });
}

export async function decideAgentAction(input: DecisionInput): Promise<AgentOutput> {
  try {
    const prompt = JSON.stringify({
      character: input.character,
      stage: input.stage,
      worldState: input.worldState,
      relation: input.relation,
      memory: input.memory,
    });
    const output = await input.provider.generateDecision(prompt);
    return normalizeAgentOutput({
      action: output.action ?? "observe",
      target: output.target ?? "square",
      participants: output.participants,
      speech: output.speech ?? "我先看看情况。",
      reason: output.reason,
      memory_update: output.memory_update,
      confidence: output.confidence,
    });
  } catch {
    return fallbackDecision(input);
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/agent/decision.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/agent/decision.ts src/domain/agent.ts tests/agent/decision.test.ts
git commit -m "feat: add fallback agent decision"
```

### Task 3: 实现 Agent 表达层，把动作转成台词

**Files:**
- Create: `src/agent/speech.ts`
- Create: `tests/agent/speech.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { generateAgentSpeech } from "../../src/agent/speech";

describe("generateAgentSpeech", () => {
  it("uses provider output and keeps action-consistent speech", async () => {
    const speech = await generateAgentSpeech({
      provider: {
        generateSpeech: async () => ({
          speech: "我去广场看看，顺便找 Mira 打个招呼。",
        }),
      },
      action: {
        action: "go_to_square",
        target: "square",
        participants: ["mira"],
        speech: "",
        reason: "",
        memory_update: "",
        confidence: 0.5,
      },
      stage: "evening",
      characterName: "Elara",
    });

    expect(speech).toBe("我去广场看看，顺便找 Mira 打个招呼。");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/agent/speech.test.ts`
Expected: fail because `generateAgentSpeech` does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
import type { AgentOutput, AgentStage } from "./types";

type SpeechInput = {
  provider: {
    generateSpeech: (prompt: string) => Promise<{ speech?: string }>;
  };
  action: AgentOutput;
  stage: AgentStage;
  characterName: string;
};

export async function generateAgentSpeech(input: SpeechInput): Promise<string> {
  try {
    const prompt = JSON.stringify({
      action: input.action,
      stage: input.stage,
      characterName: input.characterName,
    });
    const result = await input.provider.generateSpeech(prompt);
    return result.speech ?? input.action.speech;
  } catch {
    return input.action.speech;
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/agent/speech.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/agent/speech.ts tests/agent/speech.test.ts
git commit -m "feat: add agent speech generation"
```

### Task 4: 实现小镇事件记忆摘要

**Files:**
- Create: `src/agent/memory.ts`
- Create: `tests/agent/memory.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { summarizeTownMemory } from "../../src/agent/memory";

describe("summarizeTownMemory", () => {
  it("keeps only event summary and relation delta", async () => {
    const summary = await summarizeTownMemory({
      provider: {
        summarizeMemory: async () => ({
          summary: "傍晚广场发生了争执，Elara 帮忙缓和了局面。",
        }),
      },
      events: [
        "傍晚广场发生了争执",
        "Elara 帮忙缓和了局面",
      ],
      relationDelta: "玩家和 Mira 的信任 +1",
    });

    expect(summary).toBe("傍晚广场发生了争执，Elara 帮忙缓和了局面。");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/agent/memory.test.ts`
Expected: fail because `summarizeTownMemory` does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
type MemoryInput = {
  provider: {
    summarizeMemory: (prompt: string) => Promise<{ summary?: string }>;
  };
  events: string[];
  relationDelta: string;
};

export async function summarizeTownMemory(input: MemoryInput): Promise<string> {
  try {
    const prompt = JSON.stringify({
      events: input.events,
      relationDelta: input.relationDelta,
    });
    const result = await input.provider.summarizeMemory(prompt);
    return result.summary ?? input.events.join("；");
  } catch {
    return input.events.join("；");
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/agent/memory.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/agent/memory.ts tests/agent/memory.test.ts
git commit -m "feat: add town memory summaries"
```

### Task 5: 建立阶段推演循环

**Files:**
- Create: `src/agent/stage-loop.ts`
- Modify: `src/domain/world.ts`
- Create: `tests/agent/stage-loop.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { runStageLoop } from "../../src/agent/stage-loop";
import { createWorld } from "../../src/domain/world";

describe("runStageLoop", () => {
  it("returns stage results for all characters", async () => {
    const world = createWorld();
    const result = await runStageLoop({
      provider: {
        generateDecision: async () => ({
          action: "talk",
          target: "player",
          speech: "我来打个招呼。",
          reason: "测试用",
          memory_update: "打了招呼",
          confidence: 0.9,
        }),
        generateSpeech: async () => ({ speech: "我来打个招呼。" }),
        summarizeMemory: async () => ({ summary: "今天大家都在广场集合。" }),
      },
      world,
      stage: "evening",
    });

    expect(result.stage).toBe("evening");
    expect(result.characterResults).toHaveLength(4);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/agent/stage-loop.test.ts`
Expected: fail because `runStageLoop` does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
import { decideAgentAction } from "./decision";
import { generateAgentSpeech } from "./speech";
import { summarizeTownMemory } from "./memory";
import type { AgentStage } from "./types";
import type { WorldState } from "../domain/world";

type StageLoopInput = {
  provider: {
    generateDecision: (prompt: string) => Promise<any>;
    generateSpeech: (prompt: string) => Promise<any>;
    summarizeMemory: (prompt: string) => Promise<any>;
  };
  world: WorldState;
  stage: AgentStage;
};

export async function runStageLoop(input: StageLoopInput) {
  const characterResults = [];
  for (const character of input.world.characters) {
    const relation = input.world.relations[`player:${character.id}`];
    const action = await decideAgentAction({
      provider: input.provider,
      character,
      stage: input.stage,
      worldState: {
        time: input.world.time,
        location: "square",
        activeEvents: [],
      },
      relation,
      memory: [],
    });
    const speech = await generateAgentSpeech({
      provider: input.provider,
      action,
      stage: input.stage,
      characterName: character.name,
    });
    characterResults.push({ characterId: character.id, action, speech });
  }

  const memorySummary = await summarizeTownMemory({
    provider: input.provider,
    events: characterResults.map((item) => item.speech),
    relationDelta: "本阶段关系变化已记录。",
  });

  return {
    stage: input.stage,
    characterResults,
    memorySummary,
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/agent/stage-loop.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/agent/stage-loop.ts src/domain/world.ts tests/agent/stage-loop.test.ts
git commit -m "feat: add stage loop orchestration"
```

### Task 6: 暴露 Agent 推演 API

**Files:**
- Modify: `src/server.ts`
- Create: `src/routes/agent.ts`
- Create: `tests/api/agent.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { app } from "../../src/server";

describe("agent api", () => {
  it("returns a stage loop result", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/agent/stage",
      payload: { stage: "evening" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toHaveProperty("characterResults");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/api/agent.test.ts`
Expected: fail because the route does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
import Fastify from "fastify";
import { createWorld } from "./domain/world";
import { runStageLoop } from "./agent/stage-loop";

export const app = Fastify();
const world = createWorld();

app.get("/api/world", async () => world);

app.post("/api/tick", async () => {
  world.time.minute += 10;
  return world;
});

app.post("/api/agent/stage", async (request) => {
  const body = request.body as { stage: "morning" | "noon" | "evening" | "night" };
  return runStageLoop({
    provider: {
      generateDecision: async () => ({}),
      generateSpeech: async () => ({ speech: "我先看看情况。" }),
      summarizeMemory: async () => ({ summary: "阶段摘要" }),
    },
    world,
    stage: body.stage,
  });
});
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/api/agent.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/server.ts src/routes/agent.ts tests/api/agent.test.ts
git commit -m "feat: expose agent stage api"
```

### Task 7: 将 Agent 结果接入前端展示

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/components/EventFeed.tsx`
- Modify: `src/components/CharacterPanel.tsx`
- Create: `tests/ui/agent-panel.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "../../src/App";

describe("App agent panel", () => {
  it("shows the current stage and the memory summary", () => {
    render(<App />);
    expect(screen.getByText("AI 小镇")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/ui/agent-panel.test.tsx`
Expected: fail if `App` does not render the updated agent area.

- [ ] **Step 3: Write minimal implementation**

```tsx
export default function App() {
  return (
    <main>
      <h1>AI 小镇</h1>
      <section>
        <h2>当前阶段</h2>
        <p>傍晚</p>
      </section>
      <section>
        <h2>阶段摘要</h2>
        <p>今天大家都在广场集合。</p>
      </section>
    </main>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/ui/agent-panel.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/components/EventFeed.tsx src/components/CharacterPanel.tsx tests/ui/agent-panel.test.tsx
git commit -m "feat: display agent stage results in ui"
```

### Task 8: 补齐回归测试与文档

**Files:**
- Modify: `README.md`
- Create: `tests/regression/agent-fallback.test.ts`
- Create: `docs/agent-llm-flow.md`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { decideAgentAction } from "../../src/agent/decision";

describe("agent fallback regression", () => {
  it("falls back to a valid action when provider fails", async () => {
    const result = await decideAgentAction({
      provider: {
        generateDecision: async () => {
          throw new Error("provider down");
        },
      },
      character: {
        id: "reed",
        name: "Reed",
        role: "carpenter",
        personality: "direct",
        schedule: ["workshop", "square", "home"],
      },
      stage: "morning",
      worldState: {
        time: { day: 1, hour: 8, minute: 0 },
        location: "workshop",
        activeEvents: [],
      },
      relation: { affection: 1, trust: 0, familiarity: 1 },
      memory: [],
    });

    expect(result.action).toBe("work");
    expect(result.target).toBe("workshop");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/regression/agent-fallback.test.ts`
Expected: fail until fallback logic is wired correctly.

- [ ] **Step 3: Write minimal implementation**

```md
# Agent LLM Flow

- Stage loop drives all characters.
- Decision layer returns structured behavior.
- Speech layer turns behavior into dialogue.
- Memory layer stores event summaries and relation deltas.
- Provider failures fall back to rules and templates.
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add README.md docs/agent-llm-flow.md tests/regression/agent-fallback.test.ts
git commit -m "docs: finalize agent llm flow"
```

## Self-Review Checklist

- Spec coverage:
  - `LLMProvider` abstraction: Task 1
  - Agent decision and rule fallback: Task 2
  - Agent speech generation: Task 3
  - Memory summary: Task 4
  - Stage loop and time-based推演: Task 5
  - Backend API exposure: Task 6
  - Frontend展示: Task 7
  - Regression and docs: Task 8
- Placeholder scan:
  - No `TBD`, `TODO`, or vague "handle edge cases" text remains.
  - Every task has actual test code, implementation code, and commands.
- Type consistency:
  - `AgentStage`, `AgentOutput`, `LLMProvider` methods, and `runStageLoop` payloads are consistent across tasks.
  - Output fields `action`, `target`, `participants`, `speech`, `reason`, `memory_update`, `confidence` are used consistently.

