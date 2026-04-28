# Agent LLM Flow

本项目当前的 Agent 流程是“阶段循环 + 结构化结果 + 前端时间线展示”。

## 流程

1. 前端先请求 `GET /api/world` 获取世界状态。
2. 前端根据当前时间推断阶段，并请求 `POST /api/agent/stage`。
3. 服务端执行 `runStageLoop`，为每个角色生成结构化阶段结果。
4. 前端将阶段结果渲染为简洁时间线，点击后展开结构化详情。

## 接口

- `GET /api/world`
  - 返回世界时间、角色列表和关系值。
- `POST /api/tick`
  - 将世界时间推进 10 分钟。
- `POST /api/agent/stage`
  - 入参：`{ "stage": "morning" | "noon" | "evening" | "night" }`
  - 出参：阶段时间线、每个角色的动作摘要和结构化细节。

## 设计约束

- Agent 决策保持为纯域逻辑，便于单测与回归测试。
- UI 只消费 API 结果，不直接改写 Agent 内部状态。
- 结果展示默认简洁，必要时可展开查看细节。

## 当前状态

- 阶段循环已接通。
- Agent 路由已接通。
- 前端展示已接通。
- 测试覆盖了 API、UI 和阶段流回归。
