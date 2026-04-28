# Streaming LLM Flow

本仓库的流式阶段推演采用“结构化事件流 + 原始日志 + 最终阶段结果”的返回格式。

## 接口

- `GET /api/world`：读取当前世界状态
- `POST /api/agent/stage`：返回传统阶段推演结果
- `POST /api/agent/stage-stream`：返回结构化事件流、调试日志和最终阶段结果

## 事件类型

- `thinking`
- `deciding`
- `speaking`
- `memory_update`
- `log`
- `final`

## 前端展示

- 默认展示结构化事件流
- 可切换到调试日志视图
- 最终阶段结果继续用于角色面板和详情展开

## 回退策略

当流式阶段结果不可用时，系统仍会返回完整阶段结果对象，保证 UI 可以继续渲染。
