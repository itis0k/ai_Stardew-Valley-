# AI Agent Town

网页端可见、可干预的多智能体小镇 MVP。

## 当前能力

- `GET /api/world` 暴露世界状态
- `POST /api/tick` 推进世界时间
- `POST /api/agent/stage` 执行阶段循环并返回结构化结果
- 前端默认展示阶段时间线，点击后展开角色细节

## Agent 流程说明

详细说明见 [docs/agent-llm-flow.md](docs/agent-llm-flow.md)。

## 开发

```bash
npm install
npm run dev
```

## 测试

```bash
npm test
```
