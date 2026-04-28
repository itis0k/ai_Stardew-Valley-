# AI Agent Town

网页端可见、可干预的多智能体小镇 MVP。

## 当前能力

- `GET /api/world` 暴露世界状态
- `POST /api/tick` 推进世界时间
- `POST /api/agent/stage` 执行阶段循环并返回结构化结果
- `POST /api/agent/stage-stream` 返回结构化事件流、调试日志和阶段结果
- 前端默认展示阶段事件流，支持切换到调试日志视图

## Agent 流程说明

详细说明见 [docs/agent-llm-flow.md](docs/agent-llm-flow.md)。

## 流式阶段推演

详细说明见 [docs/streaming-llm-flow.md](docs/streaming-llm-flow.md)。

## DeepSeek 流程

详细说明见 [docs/deepseek-llm-flow.md](docs/deepseek-llm-flow.md)。

## 开发

```bash
npm install
npm run dev
```

## 测试

```bash
npm test
```
