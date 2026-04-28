# AI Agent Town

AI Agent Town 是一个网页端可见、可干预的多智能体小镇项目。它的目标不是单纯的聊天机器人，而是让多个角色在一个小镇里按阶段推演、建立关系、写入记忆，并把这些过程以结构化结果和可视化面板展示给用户。

当前仓库已经完成了一个可运行的 MVP，并逐步把 Agent 核心能力迁移到 Python + LangChain 服务中。前端保持 React，TS 后端保留 API 网关和回退逻辑，Python 侧负责推理、记忆和阶段聚合。

---

## 项目目标

- 构建一个“会自己运转”的 AI 小镇
- 让角色拥有阶段性的推演行为，而不是只做一次性问答
- 让角色的决策、台词、记忆和最终结果都能被用户观察
- 支持 Python + LangChain 作为 Agent 核心实现
- 允许 TS 后端在 Python 服务不可用时自动回退

---

## 技术栈

### 前端

- React
- TypeScript
- Vite
- Vitest
- Testing Library

### TS 后端

- Node.js
- Fastify
- 结构化 JSON API
- 本地回退逻辑

### Python Agent 服务

- Python 3.12
- FastAPI
- LangChain
- LangChain OpenAI 适配层
- Pydantic
- Pytest

### 运行环境

- conda 独立环境
- 推荐环境名：`ai-town`

---

## 系统设计

仓库采用前后端分离 + Python Agent 服务的三层结构：

1. `UI Layer`
   - 负责小镇面板、阶段事件流、调试日志和角色展示
   - 不直接参与 Agent 推理

2. `TS API Gateway`
   - 继续使用 Fastify 提供 HTTP 接口
   - 优先调用 Python Agent 服务
   - 当 Python 服务失败时，自动回退到本地逻辑

3. `Python Agent Service`
   - 使用 LangChain 组织 prompt、memory 和 chain
   - 负责推理、记忆摘要和阶段聚合
   - 输出前端可直接消费的结构化 JSON

### 关键设计原则

- `Agent 核心下沉`
  - 推理和记忆由 Python 负责
- `接口稳定`
  - TS 与前端继续消费稳定 JSON 结构
- `可回退`
  - Python 不可用时系统仍可运行
- `结构化优先`
  - 优先保留结构化事件、阶段结果和记忆摘要

---

## 当前能力

### API

- `GET /api/world`
  - 返回当前世界状态
- `POST /api/tick`
  - 推进世界时间
- `POST /api/agent/stage`
  - 执行阶段推演并返回结构化结果
- `POST /api/agent/stage-stream`
  - 返回结构化事件流、原始日志和阶段结果

### 前端

- 默认展示阶段面板
- 阶段面板包含：
  - 决策
  - 台词
  - 记忆
  - 结果
- 默认展开“结果”
- 支持切换到调试日志视图

### Python Agent 服务

- 通过 `python-agent/` 目录独立运行
- 读取根目录 `config/model.json`
- 使用 LangChain chain 组织阶段推演
- 在模型不可用或配置不完整时自动回退到本地规则逻辑

---

## 目录结构

```text
.
├── src/                  # TypeScript 前端、后端和 streaming bridge
├── tests/                # TS 单测、集成测试和回归测试
├── python-agent/         # 独立 Python Agent 服务
├── config/               # Python Agent 模型配置
├── docs/                 # 设计文档、实施计划和流程说明
└── README.md
```

### 主要目录说明

- `src/`
  - `App.tsx`：前端主入口
  - `components/`：阶段面板、日志面板、角色面板等 UI 组件
  - `server.ts`：Fastify 服务入口
  - `routes/streaming.ts`：阶段流式 API
  - `streaming/python-agent.ts`：TS 调用 Python Agent 的桥接层

- `python-agent/`
  - `app.py`：FastAPI 入口
  - `chains.py`：LangChain chain 组装
  - `service.py`：阶段推演服务
  - `schemas.py`：请求/响应数据结构
  - `settings.py`：模型配置读取
  - `tests/`：Python 单测

- `config/`
  - `model.json`：DeepSeek / 模型 provider 配置

---

## 本地运行

### 1. 安装 Node 依赖

```bash
npm install
```

### 2. 启动前端 + TS 后端

```bash
npm run dev
```

默认会启动 Vite 开发服务和 TS 后端编排逻辑。

### 3. 创建并激活 Python conda 环境

推荐使用独立 conda 环境 `ai-town`：

```bash
conda create -n ai-town python=3.12
conda activate ai-town
```

如果环境已经存在，可以直接激活：

```bash
conda activate ai-town
```

### 4. 安装 Python 依赖

```bash
conda activate ai-town
pip install fastapi uvicorn langchain langchain-openai pydantic pytest requests httpx
```

### 5. 启动 Python Agent 服务

在 `python-agent/` 目录下运行：

```bash
conda activate ai-town
cd python-agent
uvicorn app:app --host 127.0.0.1 --port 8001
```

### 6. 配置 TS 后端连接 Python 服务

默认情况下，TS 后端会读取：

```bash
PYTHON_AGENT_URL=http://127.0.0.1:8001
```

如果没有显式设置，代码会回退到这个默认地址。

---

## Python 模型配置

Python Agent 使用根目录的 [`config/model.json`](config/model.json) 作为模型配置文件。

示例：

```json
{
  "provider": "deepseek",
  "model": "deepseek-chat",
  "baseUrl": "https://api.deepseek.com",
  "apiKey": "DEEPSEEK_API_KEY",
  "temperature": 0.7,
  "stream": true
}
```

### 字段说明

- `provider`
  - 当前示例使用 `deepseek`
- `model`
  - 模型名称
- `baseUrl`
  - OpenAI 兼容 API 地址
- `apiKey`
  - API Key 占位或真实值
- `temperature`
  - 采样温度
- `stream`
  - 是否启用流式能力

---

## 测试

### TS 测试

```bash
npm test
```

### TS 构建

```bash
npm run build
```

### Python 测试

```bash
cd python-agent
pytest tests -v
```

> Python 测试建议在 `ai-town` conda 环境下运行。

---

## 当前 Agent 流程

### 阶段推演

1. TS 后端接收 `/api/agent/stage-stream`
2. TS 尝试调用 Python Agent 服务
3. Python 服务通过 LangChain chain 进行阶段推演
4. 如果 Python 服务失败，TS 自动回退到本地逻辑
5. 前端展示结构化事件流与阶段面板

### 结果结构

Python 和 TS 之间传递的结果保持一致，核心字段包括：

- `stage`
- `worldTime`
- `timeline`
- `results`
- `memorySummary`

---

## 常用开发命令

### TS

```bash
npm run dev
npm test
npm run build
```

### Python

```bash
conda activate ai-town
cd python-agent
uvicorn app:app --host 127.0.0.1 --port 8001
pytest tests -v
```

---

## 设计文档

- [Agent 流程说明](docs/agent-llm-flow.md)
- [流式 LLM 接入说明](docs/streaming-llm-flow.md)
- [DeepSeek 接入说明](docs/deepseek-llm-flow.md)
- [Python LangChain 重构说明](docs/superpowers/specs/2026-04-28-ai-agent-town-python-langchain-spec.md)

---

## 备注

- 这个项目目前还在持续演进中，API 结构、Python chain、前端阶段面板都可能继续优化。
- 如果你只想先跑起来，最小路径是：
  1. 激活 `ai-town` conda 环境
  2. 启动 `python-agent/app.py`
  3. 启动 `npm run dev`
  4. 打开前端页面查看阶段面板

