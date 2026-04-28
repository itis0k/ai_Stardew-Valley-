# AI Agent 小镇 Python LangChain Agent 重构 Spec

**目标：** 将 AI 小镇的 Agent 核心能力重构到 Python + LangChain 服务中，由该服务负责推理、记忆和阶段聚合，TS 后端通过 HTTP JSON 调用它完成阶段推演。

**背景：** 当前 Agent 能力主要分散在 TypeScript 代码中，虽然可运行，但推理层、记忆层和阶段聚合层耦合在一起，不利于复杂 Agent 能力扩展。重构到 Python + LangChain 后，可以更自然地组织提示词、记忆和阶段推演流程，同时保留现有 TS 前端与编排层作为对外接口。

**设计原则：**
- Agent 核心下沉：推理、记忆和阶段聚合都由 Python 服务负责。
- 接口清晰：TS 仅通过 HTTP JSON 调用 Python 服务，不直接参与推理。
- 渐进迁移：前端和大部分 TS UI 不改，先替换 Agent 服务边界。
- 保持可回退：Python 服务不可用时，TS 侧仍需保留稳定的降级逻辑。
- 结构化优先：Python 侧输出结构化结果，TS 侧只负责展示与转发。

---

## 1. 需求范围

### 1.1 必做能力
- Python Agent 服务负责角色推理。
- Python Agent 服务负责记忆摘要生成。
- Python Agent 服务负责阶段聚合。
- TS 后端通过 HTTP JSON 调用 Python 服务。
- Python 服务输出结构化阶段结果。
- TS 侧保留回退路径，确保服务异常时仍可返回结果。

### 1.2 非目标
- 不在第一版迁移整个前端。
- 不把 TS 后端完全删除。
- 不引入队列或回调系统。
- 不改成 WebSocket 或 SSE 主协议。
- 不把所有业务逻辑都挤到 Python 外壳脚本里。

### 1.3 约束
- 接口层面使用 HTTP JSON。
- Python 服务必须能独立测试。
- Agent 结果必须保持现有前端可消费的结构。
- TS 编排层不应再承载复杂推理逻辑。

---

## 2. 总体架构

系统分为 3 层：

1. `TS API Gateway`
   - 保留 Fastify 入口。
   - 负责接收前端请求、调用 Python Agent 服务、处理回退。

2. `Python Agent Service`
   - 负责角色决策、记忆摘要和阶段聚合。
   - 以 LangChain 组织提示词、记忆和输出结构。

3. `UI Layer`
   - 继续消费现有阶段结果和事件流。
   - 不直接接触 Python 服务。

### 2.1 为什么这样拆
- TS 继续承担 Web 服务入口，迁移风险低。
- Python 负责真正复杂的 Agent 编排，更贴近 LangChain 的优势。
- 前端不变，避免一次性重做 UI。
- 回退逻辑仍保留在 TS 层，保证服务稳定性。

---

## 3. Python Agent 服务职责

### 3.1 推理

Python 服务需要为每个角色生成：

- `action`
- `target`
- `speech`
- `reason`
- `confidence`

### 3.2 记忆摘要

Python 服务需要为每个阶段生成：

- 阶段摘要
- 关键事件摘要
- 关系变化摘要

### 3.3 阶段聚合

Python 服务需要把多个角色结果聚合成：

- `stage`
- `worldTime`
- `timeline`
- `results`
- `memorySummary`

### 3.4 LangChain 使用方式

LangChain 主要用于：

- prompt 组织
- memory 组织
- 输出结构化结果解析

不要求第一版引入复杂 agent tool chain。

---

## 4. TS 与 Python 的接口

### 4.1 请求格式

TS 调用 Python 服务时发送 JSON：

```json
{
  "stage": "evening",
  "world": {
    "time": { "day": 1, "hour": 18, "minute": 0 },
    "characters": [],
    "relations": {}
  },
  "mode": "stage-run"
}
```

### 4.2 响应格式

Python 服务返回 JSON：

```json
{
  "stage": "evening",
  "worldTime": { "day": 1, "hour": 18, "minute": 0 },
  "timeline": [
    {
      "id": "stage:evening",
      "title": "evening 阶段",
      "summary": "已推演 2 名角色的阶段结果",
      "status": "completed"
    }
  ],
  "results": [
    {
      "characterId": "elara",
      "characterName": "Elara",
      "stage": "evening",
      "action": { "kind": "talk", "target": "player" },
      "summary": "Elara 在 evening 选择和玩家交流。",
      "details": {
        "role": "farmer",
        "personality": "warm",
        "location": "广场",
        "relation": { "affection": 2, "trust": 6, "familiarity": 4 }
      }
    }
  ],
  "memorySummary": "傍晚广场发生了互动，关系略有变化。"
}
```

### 4.3 回退策略

如果 Python 服务失败：

- TS 使用现有本地回退逻辑生成阶段结果。
- 页面仍展示完整阶段数据。
- 失败原因记录在日志中，但不影响主视图。

---

## 5. 文件边界

### 5.1 Python 侧

建议新增：

- `python-agent/`
  - `app.py`
  - `schemas.py`
  - `prompts.py`
  - `service.py`
  - `tests/`

### 5.2 TS 侧

建议修改：

- `src/routes/streaming.ts`
- `src/streaming/stage-streaming-runner.ts`
- `src/streaming/fallback-runner.ts`
- `src/server.ts`
- `tests/api/*`

### 5.3 不建议动的部分

- `src/App.tsx`
- `src/components/*`
- `src/domain/*` 中与展示无关的基础模型

---

## 6. 错误处理

### 6.1 Python 服务不可达
- TS 自动回退。
- 返回可观察的错误日志。

### 6.2 Python 返回结构不完整
- TS 视为失败。
- 启用回退逻辑。

### 6.3 LangChain 输出解析失败
- Python 侧返回明确错误。
- TS 继续触发回退。

---

## 7. 测试策略

### 7.1 Python 单测
- 测角色推理输出结构。
- 测记忆摘要输出结构。
- 测阶段聚合输出结构。

### 7.2 TS 单测
- 测 HTTP JSON 调用 Python 的适配。
- 测 Python 失败时的回退路径。

### 7.3 集成测试
- 用 mock Python 服务跑一次完整阶段推演。
- 验证前端仍能消费阶段结果。

---

## 8. 交付边界

第一版完成时，应该能看到：

- Python + LangChain 负责 Agent 核心。
- TS 通过 HTTP JSON 调用 Python。
- 失败时 TS 自动回退。
- 前端无需大改即可继续工作。

不应包含：

- WebSocket / SSE 迁移
- 队列系统
- 全量前端重写
- 复杂工具调用链

