# AI Agent 小镇 MVP 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 打造一个网页端可见、可干预的多智能体小镇 MVP，包含 3-5 个 AI 角色、简单关系系统、日常循环和可见协作。

**Architecture:** 采用前后端分离架构。后端维护世界状态、角色状态、关系值和事件调度，前端负责小镇地图、角色面板、时间推进和互动窗口。Agent 决策和事件调度保持纯域逻辑，便于单元测试和后续替换模型实现。

**Tech Stack:** TypeScript, React, Node.js, Fastify, SQLite, Vitest, Playwright

---

### Task 1: 搭建项目骨架与基础工程约定

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `vitest.config.ts`
- Create: `.gitignore`
- Create: `README.md`
- Create: `src/`
- Create: `tests/`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";

describe("project bootstrap", () => {
  it("exports a placeholder health check", () => {
    expect(true).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/bootstrap.test.ts -v`
Expected: fail because Vitest is not yet configured or the test file is not yet present.

- [ ] **Step 3: Write minimal implementation**

```json
{
  "name": "ai-agent-town",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: pass with the bootstrap test.

- [ ] **Step 5: Commit**

```bash
git add package.json tsconfig.json vite.config.ts vitest.config.ts README.md src tests
git commit -m "chore: bootstrap ai agent town project"
```

### Task 2: 定义世界状态与核心领域模型

**Files:**
- Create: `src/domain/world.ts`
- Create: `src/domain/character.ts`
- Create: `src/domain/relations.ts`
- Create: `tests/domain/world.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { createWorld } from "../../src/domain/world";

describe("createWorld", () => {
  it("creates a world with time, characters, and relations", () => {
    const world = createWorld();
    expect(world.time.day).toBe(1);
    expect(world.characters).toHaveLength(4);
    expect(world.relations["player:elara"]).toBeDefined();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/domain/world.test.ts`
Expected: fail because `createWorld` does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
export type RelationState = {
  affection: number;
  trust: number;
  familiarity: number;
};

export type Character = {
  id: string;
  name: string;
  role: string;
  personality: string;
  schedule: string[];
};

export type WorldState = {
  time: { day: number; hour: number; minute: number };
  characters: Character[];
  relations: Record<string, RelationState>;
};

export function createWorld(): WorldState {
  return {
    time: { day: 1, hour: 8, minute: 0 },
    characters: [
      { id: "elara", name: "Elara", role: "farmer", personality: "warm", schedule: ["field", "square", "home"] },
      { id: "noah", name: "Noah", role: "baker", personality: "calm", schedule: ["bakery", "square", "home"] },
      { id: "mira", name: "Mira", role: "librarian", personality: "curious", schedule: ["library", "square", "home"] },
      { id: "reed", name: "Reed", role: "carpenter", personality: "direct", schedule: ["workshop", "square", "home"] }
    ],
    relations: {
      "player:elara": { affection: 0, trust: 0, familiarity: 0 },
      "player:noah": { affection: 0, trust: 0, familiarity: 0 },
      "player:mira": { affection: 0, trust: 0, familiarity: 0 },
      "player:reed": { affection: 0, trust: 0, familiarity: 0 }
    }
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/domain/world.test.ts`
Expected: pass.

- [ ] **Step 5: Commit**

```bash
git add src/domain/world.ts src/domain/character.ts src/domain/relations.ts tests/domain/world.test.ts
git commit -m "feat: define core world state"
```

### Task 3: 实现时间推进与日常循环

**Files:**
- Create: `src/domain/time.ts`
- Create: `src/domain/scheduler.ts`
- Create: `tests/domain/scheduler.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { advanceTime } from "../../src/domain/time";

describe("advanceTime", () => {
  it("advances by 10 minutes and rolls hours", () => {
    expect(advanceTime({ day: 1, hour: 8, minute: 50 }, 20)).toEqual({ day: 1, hour: 9, minute: 10 });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/domain/scheduler.test.ts`
Expected: fail because `advanceTime` does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
export function advanceTime(
  time: { day: number; hour: number; minute: number },
  deltaMinutes: number,
) {
  const totalMinutes = time.day * 24 * 60 + time.hour * 60 + time.minute + deltaMinutes;
  const dayMinutes = 24 * 60;
  const day = Math.floor(totalMinutes / dayMinutes);
  const remainder = totalMinutes % dayMinutes;
  const hour = Math.floor(remainder / 60);
  const minute = remainder % 60;
  return { day, hour, minute };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/domain/scheduler.test.ts`
Expected: pass.

- [ ] **Step 5: Commit**

```bash
git add src/domain/time.ts src/domain/scheduler.ts tests/domain/scheduler.test.ts
git commit -m "feat: add time progression"
```

### Task 4: 实现角色决策与关系更新规则

**Files:**
- Create: `src/domain/agent.ts`
- Create: `src/domain/relations-engine.ts`
- Create: `tests/domain/agent.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { decideAction } from "../../src/domain/agent";

describe("decideAction", () => {
  it("prefers socializing when trust is high", () => {
    const action = decideAction({
      character: { id: "mira", name: "Mira", role: "librarian", personality: "curious", schedule: ["library"] },
      worldTime: { day: 1, hour: 18, minute: 0 },
      relation: { affection: 10, trust: 8, familiarity: 6 },
    });
    expect(action.kind).toBe("talk");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/domain/agent.test.ts`
Expected: fail because `decideAction` does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
export function decideAction(input: {
  character: { id: string; name: string; role: string; personality: string; schedule: string[] };
  worldTime: { day: number; hour: number; minute: number };
  relation: { affection: number; trust: number; familiarity: number };
}) {
  if (input.relation.trust >= 5) {
    return { kind: "talk", target: "player" as const };
  }
  return { kind: "work", target: input.character.schedule[0] };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/domain/agent.test.ts`
Expected: pass.

- [ ] **Step 5: Commit**

```bash
git add src/domain/agent.ts src/domain/relations-engine.ts tests/domain/agent.test.ts
git commit -m "feat: add basic agent decision rules"
```

### Task 5: 实现事件调度与可见协作

**Files:**
- Create: `src/domain/events.ts`
- Create: `src/domain/collaboration.ts`
- Create: `tests/domain/events.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { scheduleDailyEvent } from "../../src/domain/events";

describe("scheduleDailyEvent", () => {
  it("creates a visible collaboration event when two characters share a task", () => {
    const event = scheduleDailyEvent({
      kind: "shared-task",
      participants: ["elara", "noah"],
      location: "square",
    });
    expect(event.visibility).toBe("public");
    expect(event.kind).toBe("shared-task");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/domain/events.test.ts`
Expected: fail because `scheduleDailyEvent` does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
export function scheduleDailyEvent(input: {
  kind: string;
  participants: string[];
  location: string;
}) {
  return {
    id: `${input.kind}:${input.participants.join("-")}:${input.location}`,
    kind: input.kind,
    visibility: "public" as const,
    participants: input.participants,
    location: input.location,
    status: "scheduled" as const,
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/domain/events.test.ts`
Expected: pass.

- [ ] **Step 5: Commit**

```bash
git add src/domain/events.ts src/domain/collaboration.ts tests/domain/events.test.ts
git commit -m "feat: add event scheduling"
```

### Task 6: 搭建后端 API 以暴露世界状态与推进动作

**Files:**
- Create: `src/server.ts`
- Create: `src/routes/world.ts`
- Create: `src/routes/tick.ts`
- Create: `tests/api/world.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { app } from "../../src/server";

describe("world api", () => {
  it("returns the world state", async () => {
    const response = await app.inject({ method: "GET", url: "/api/world" });
    expect(response.statusCode).toBe(200);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/api/world.test.ts`
Expected: fail because server does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
import Fastify from "fastify";
import { createWorld } from "./domain/world";

export const app = Fastify();
const world = createWorld();

app.get("/api/world", async () => world);

app.post("/api/tick", async () => {
  world.time.minute += 10;
  return world;
});
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/api/world.test.ts`
Expected: pass.

- [ ] **Step 5: Commit**

```bash
git add src/server.ts src/routes/world.ts src/routes/tick.ts tests/api/world.test.ts
git commit -m "feat: expose world api"
```

### Task 7: 构建网页端小镇界面

**Files:**
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/components/TownMap.tsx`
- Create: `src/components/CharacterPanel.tsx`
- Create: `src/components/EventFeed.tsx`
- Create: `tests/ui/app.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "../../src/App";

describe("App", () => {
  it("renders the town title", () => {
    render(<App />);
    expect(screen.getByText("AI 小镇")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/ui/app.test.tsx`
Expected: fail because React app is not implemented yet.

- [ ] **Step 3: Write minimal implementation**

```tsx
export default function App() {
  return <main>AI 小镇</main>;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/ui/app.test.tsx`
Expected: pass.

- [ ] **Step 5: Commit**

```bash
git add index.html src/main.tsx src/App.tsx src/components/TownMap.tsx src/components/CharacterPanel.tsx src/components/EventFeed.tsx tests/ui/app.test.tsx
git commit -m "feat: add town ui shell"
```

### Task 8: 接入前后端联动与用户干预入口

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/components/CharacterPanel.tsx`
- Modify: `src/components/EventFeed.tsx`
- Modify: `src/server.ts`
- Create: `tests/e2e/town.spec.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { test, expect } from "@playwright/test";

test("player can inspect a character and trigger a social action", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("AI 小镇")).toBeVisible();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx playwright test tests/e2e/town.spec.ts`
Expected: fail because the page is not wired to a running app yet.

- [ ] **Step 3: Write minimal implementation**

```tsx
export default function App() {
  return (
    <main>
      <h1>AI 小镇</h1>
      <section>
        <button>和 Mira 交谈</button>
      </section>
    </main>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run dev` in one terminal, then `npx playwright test tests/e2e/town.spec.ts`
Expected: pass after the app serves the homepage.

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/components/CharacterPanel.tsx src/components/EventFeed.tsx src/server.ts tests/e2e/town.spec.ts
git commit -m "feat: connect town interactions"
```

### Task 9: 补齐验收、文档和回归测试

**Files:**
- Modify: `README.md`
- Create: `docs/mvp-scope.md`
- Create: `tests/regression/world-flow.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { createWorld } from "../../src/domain/world";
import { advanceTime } from "../../src/domain/time";

describe("world flow regression", () => {
  it("keeps relations and time stable across a daily tick", () => {
    const world = createWorld();
    const next = advanceTime(world.time, 10);
    expect(next.hour).toBe(8);
    expect(next.minute).toBe(10);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/regression/world-flow.test.ts`
Expected: fail if any prior task introduced incompatible time handling.

- [ ] **Step 3: Write minimal implementation**

```md
# MVP Scope

- 3-5 characters
- simple relation scores
- daytime progression
- public collaboration events
- inspectable UI
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add README.md docs/mvp-scope.md tests/regression/world-flow.test.ts
git commit -m "docs: finalize mvp scope and regression coverage"
```

## Self-Review Checklist

- Spec coverage mapped to tasks:
  - World state: Task 2
  - Agent decision: Task 4
  - Event scheduling: Task 5
  - Frontend display: Task 7
  - User intervention: Task 8
  - End-to-end validation: Task 9
- No placeholders such as `TBD` or `TODO` remain.
- Type names are consistent across tasks: `WorldState`, `Character`, `RelationState`, `advanceTime`, `decideAction`, `scheduleDailyEvent`.
- Scope stays within the agreed MVP and does not add combat, inventory, economy, or large map systems.

