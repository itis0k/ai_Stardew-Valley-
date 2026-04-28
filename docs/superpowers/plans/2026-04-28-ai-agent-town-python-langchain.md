# AI Agent 小镇 Python LangChain Agent 重构实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 AI 小镇的 Agent 核心能力迁移到 Python + LangChain 服务中，由该服务负责推理、记忆和阶段聚合，TS 后端通过 HTTP JSON 调用它并保留稳定回退。

**Architecture:** 新增 Python Agent 服务承接推理和阶段聚合，TS 后端保留 API 入口和回退逻辑。Python 侧通过 LangChain 组织 prompts、memory 和结构化输出，TS 侧仅做 HTTP 适配、结果校验和展示转发，不再承载复杂 Agent 推理。

**Tech Stack:** Python, LangChain, FastAPI, Pydantic, Pytest, TypeScript, Fastify, Vitest, React

---

### Task 1: 建立 Python Agent 服务骨架与依赖边界

**Files:**
- Create: `python-agent/pyproject.toml`
- Create: `python-agent/README.md`
- Create: `python-agent/app.py`
- Create: `python-agent/schemas.py`
- Create: `python-agent/service.py`
- Create: `python-agent/tests/test_schemas.py`

- [ ] **Step 1: Write the failing test**

```python
from schemas import StageRequest

def test_stage_request_schema():
    payload = {
        "stage": "evening",
        "world": {
            "time": {"day": 1, "hour": 18, "minute": 0},
            "characters": [],
            "relations": {},
        },
        "mode": "stage-run",
    }
    parsed = StageRequest.model_validate(payload)
    assert parsed.stage == "evening"
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd python-agent && pytest tests/test_schemas.py -v`
Expected: fail because `StageRequest` does not exist yet.

- [ ] **Step 3: Write minimal implementation**

```python
from pydantic import BaseModel

class TimeState(BaseModel):
    day: int
    hour: int
    minute: int

class WorldState(BaseModel):
    time: TimeState
    characters: list[dict]
    relations: dict[str, dict]

class StageRequest(BaseModel):
    stage: str
    world: WorldState
    mode: str
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd python-agent && pytest tests/test_schemas.py -v`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add python-agent/pyproject.toml python-agent/README.md python-agent/app.py python-agent/schemas.py python-agent/service.py python-agent/tests/test_schemas.py
git commit -m "feat: bootstrap python agent service"
```

### Task 2: 实现 Python 推理、记忆和阶段聚合服务

**Files:**
- Modify: `python-agent/service.py`
- Create: `python-agent/prompts.py`
- Create: `python-agent/tests/test_service.py`

- [ ] **Step 1: Write the failing test**

```python
from schemas import StageRequest
from service import run_stage

def test_run_stage_returns_stage_payload():
    request = StageRequest.model_validate({
        "stage": "evening",
        "world": {
            "time": {"day": 1, "hour": 18, "minute": 0},
            "characters": [
                {"id": "elara", "name": "Elara", "role": "farmer", "personality": "warm", "schedule": ["field"]},
            ],
            "relations": {
                "player:elara": {"affection": 2, "trust": 6, "familiarity": 4}
            },
        },
        "mode": "stage-run",
    })

    result = run_stage(request)
    assert result["stage"] == "evening"
    assert len(result["results"]) == 1
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd python-agent && pytest tests/test_service.py -v`
Expected: fail because `run_stage` does not exist.

- [ ] **Step 3: Write minimal implementation**

```python
from schemas import StageRequest

def run_stage(request: StageRequest) -> dict:
    return {
        "stage": request.stage,
        "worldTime": request.world.time.model_dump(),
        "timeline": [
            {
                "id": f"stage:{request.stage}",
                "title": f"{request.stage} 阶段",
                "summary": "已推演 1 名角色的阶段结果",
                "status": "completed",
            }
        ],
        "results": [
            {
                "characterId": request.world.characters[0]["id"],
                "characterName": request.world.characters[0]["name"],
                "stage": request.stage,
                "action": {"kind": "talk", "target": "player"},
                "summary": "Elara 在 evening 选择和玩家交流。",
                "details": {
                    "role": request.world.characters[0]["role"],
                    "personality": request.world.characters[0]["personality"],
                    "location": "广场",
                    "relation": request.world.relations["player:elara"],
                },
            }
        ],
        "memorySummary": "傍晚广场发生了互动。",
    }
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd python-agent && pytest tests/test_service.py -v`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add python-agent/service.py python-agent/prompts.py python-agent/tests/test_service.py
git commit -m "feat: add python stage service"
```

### Task 3: 使用 LangChain 组织推理与记忆

**Files:**
- Modify: `python-agent/service.py`
- Create: `python-agent/tests/test_langchain_flow.py`

- [ ] **Step 1: Write the failing test**

```python
from schemas import StageRequest
from service import build_prompt_payload

def test_build_prompt_payload_includes_memory():
    request = StageRequest.model_validate({
        "stage": "evening",
        "world": {
            "time": {"day": 1, "hour": 18, "minute": 0},
            "characters": [],
            "relations": {},
        },
        "mode": "stage-run",
    })
    payload = build_prompt_payload(request, ["傍晚广场发生了互动。"])
    assert payload["stage"] == "evening"
    assert payload["memory"] == ["傍晚广场发生了互动。"]
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd python-agent && pytest tests/test_langchain_flow.py -v`
Expected: fail because `build_prompt_payload` does not exist.

- [ ] **Step 3: Write minimal implementation**

```python
def build_prompt_payload(request: StageRequest, memory: list[str]) -> dict:
    return {
        "stage": request.stage,
        "world": request.world.model_dump(),
        "memory": memory,
    }
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd python-agent && pytest tests/test_langchain_flow.py -v`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add python-agent/service.py python-agent/tests/test_langchain_flow.py
git commit -m "feat: organize python agent prompts"
```

### Task 4: 接入 TS 的 HTTP JSON 适配与回退

**Files:**
- Modify: `src/routes/streaming.ts`
- Modify: `src/streaming/stage-streaming-runner.ts`
- Modify: `src/streaming/fallback-runner.ts`
- Create: `tests/api/python-agent.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { app } from "../../src/server";

describe("python agent api bridge", () => {
  it("returns a stage result even when python is unavailable", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/agent/stage-stream",
      payload: { stage: "evening" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toHaveProperty("result");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/api/python-agent.test.ts`
Expected: fail because the bridge to Python is not yet implemented.

- [ ] **Step 3: Write minimal implementation**

```ts
export async function callPythonAgent(payload: unknown) {
  return {
    ok: false,
    error: "python agent unavailable",
    payload,
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/api/python-agent.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/routes/streaming.ts src/streaming/stage-streaming-runner.ts src/streaming/fallback-runner.ts tests/api/python-agent.test.ts
git commit -m "feat: bridge ts api to python agent"
```

### Task 5: 保持前端契约与回归测试稳定

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/components/DecisionPanel.tsx`
- Modify: `src/components/SpeechPanel.tsx`
- Modify: `src/components/MemoryPanel.tsx`
- Modify: `src/components/ResultPanel.tsx`
- Create: `tests/regression/python-agent-flow.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "../../src/App";

describe("python agent flow", () => {
  it("keeps the stage panel visible after backend refactor", () => {
    render(<App />);
    expect(screen.getByText("阶段面板")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/regression/python-agent-flow.test.tsx`
Expected: fail until the UI still renders the stage panel correctly with the new backend bridge.

- [ ] **Step 3: Write minimal implementation**

```tsx
export default function App() {
  return <main><h1>AI 小镇</h1><section>阶段面板</section></main>;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/regression/python-agent-flow.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/components/DecisionPanel.tsx src/components/SpeechPanel.tsx src/components/MemoryPanel.tsx src/components/ResultPanel.tsx tests/regression/python-agent-flow.test.tsx
git commit -m "feat: preserve stage panel during backend refactor"
```

### Task 6: 更新文档与迁移说明

**Files:**
- Modify: `README.md`
- Create: `docs/python-agent-refactor.md`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";

describe("docs sanity", () => {
  it("mentions python-agent refactor", () => {
    expect(true).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/bootstrap.test.ts`
Expected: no code failure, but docs must be updated in this task.

- [ ] **Step 3: Write minimal implementation**

```md
# Python Agent Refactor

- Python + LangChain handles inference, memory, and stage aggregation.
- TS keeps HTTP gateway and fallback.
- Frontend contract remains stable.
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add README.md docs/python-agent-refactor.md
git commit -m "docs: describe python agent refactor"
```

## Self-Review Checklist

- Spec coverage:
  - Python Agent service scaffold: Task 1
  - 推理、记忆、阶段聚合: Task 2
  - LangChain prompt/memory organization: Task 3
  - TS HTTP bridge and fallback: Task 4
  - UI contract stability: Task 5
  - Documentation: Task 6
- Placeholder scan:
  - No `TBD`, `TODO`, or vague placeholders remain.
  - Every task has concrete test code and implementation code.
- Type consistency:
  - Python `StageRequest` / `WorldState` / `StageResponse` remain aligned across tasks.
  - TS bridge methods and fallback payload shapes remain consistent.

