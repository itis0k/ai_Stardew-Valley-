# AI Agent 小镇 DeepSeek 接入 Spec

**目标：** 为 AI 小镇的阶段推演接入 DeepSeek 作为一个可配置的模型 provider，通过 JSON 配置文件驱动接入参数，并保持结构化事件流、原始日志和稳定回退路径不变。

**背景：** 现有系统已经支持统一的流式模型抽象、阶段推演、结构化事件流和非流式回退。下一步要把抽象层落到具体厂商，但仍需保持 provider 可切换、业务层不依赖 SDK、以及模型失败时小镇可继续运行。

**设计原则：**
- 配置驱动：模型参数、地址和开关通过 JSON 配置文件管理。
- 阶段优先：DeepSeek 只用于阶段推演，不接第一版实时聊天。
- 双轨输出：默认生成结构化事件流，同时保留原始日志。
- 稳定降级：DeepSeek 异常时仍使用现有回退路径完成阶段推演。
- 可替换：业务层只依赖统一 provider 接口，不直接依赖 DeepSeek SDK。

---

## 1. 需求范围

### 1.1 必做能力
- 使用 JSON 配置文件读取 DeepSeek 连接参数。
- 通过统一 provider 接口发起阶段推演请求。
- 支持流式输出。
- 保留结构化事件流与原始日志。
- 支持非流式回退。
- 失败时不阻断阶段结果返回。

### 1.2 非目标
- 不做用户主动对话接入。
- 不做多 provider 自动路由。
- 不做环境变量配置。
- 不做 YAML/TOML 配置解析。
- 不做复杂工具调用链。

### 1.3 约束
- 第一版只覆盖阶段推演。
- 业务层不得直接依赖 DeepSeek 专有 SDK 类型。
- 配置文件必须可在本地开发环境直接读取。
- 所有模型输出依然要经过结构化归一化和回退校验。

---

## 2. 总体架构

系统分为 4 层：

1. `DeepSeekConfig`
   - 读取 JSON 配置文件中的 provider 参数。
   - 负责将配置转成运行时可用的 provider 初始化对象。

2. `DeepSeekAdapter`
   - 把统一请求转换成 DeepSeek 可理解的模型请求。
   - 负责流式和非流式两种调用方式。

3. `StageStreamingRunner`
   - 负责阶段推演主流程。
   - 调用 DeepSeek，并把流式 chunk 归一化为结构化事件流。

4. `FallbackRunner`
   - 当 DeepSeek 调用失败或返回异常时，接管阶段推演。
   - 保证最终仍可得到完整阶段结果。

### 2.1 为什么这样拆
- 配置读取与模型调用解耦，方便后续换厂商。
- 适配层屏蔽 DeepSeek 的协议细节，业务层仍然只看统一事件。
- 阶段推演保持唯一主循环，不引入用户聊天和工具链复杂度。
- 回退逻辑独立，避免 provider 异常拖垮整条链路。

---

## 3. 配置设计

### 3.1 JSON 配置文件

建议配置文件路径为：

- `config/model.json`

示例结构：

```json
{
  "provider": "deepseek",
  "model": "deepseek-chat",
  "baseUrl": "https://api.deepseek.com",
  "apiKey": "replace-me",
  "temperature": 0.2,
  "stream": true
}
```

### 3.2 配置字段

- `provider`
  - 固定为 `deepseek`
- `model`
  - DeepSeek 模型名
- `baseUrl`
  - DeepSeek API 地址
- `apiKey`
  - API 密钥
- `temperature`
  - 推演温度
- `stream`
  - 是否启用流式

### 3.3 配置边界

- 第一版只读 JSON，不做多层环境合并。
- 配置文件内容必须可以直接映射到运行时 provider 初始化参数。
- API key 只通过配置文件提供，不新增环境变量约定。

---

## 4. 请求与输出

### 4.1 统一请求

DeepSeek 接入仍走现有统一请求结构：

- `model`
- `messages`
- `stream`
- `temperature`
- `metadata`

`metadata` 至少包括：

- `stage`
- `characterId`
- `worldTime`
- `relationSnapshot`
- `memorySummary`

### 4.2 结构化事件流

DeepSeek 的流式响应要归一化为：

- `thinking`
- `deciding`
- `speaking`
- `memory_update`
- `log`
- `final`

### 4.3 原始日志

原始日志保留用于：

- 调试模型输出
- 排查 JSON 配置问题
- 检查流式中断和失败回退

它不替代结构化事件流。

---

## 5. 调用流程

### 5.1 流式主路径

1. 读取 `config/model.json`。
2. 使用 JSON 参数初始化 DeepSeek provider。
3. 阶段推演时发起流式调用。
4. 将 chunk 归一化为结构化事件流。
5. 聚合成阶段结果并返回前端。

### 5.2 非流式回退

触发回退的条件包括：

- 配置文件缺失
- API key 无效
- 网络错误
- 流式 chunk 解析失败
- 最终输出结构不完整

回退时：

- 使用现有规则 Runner 生成阶段结果
- 继续返回结构化事件流和原始日志字段
- 不让前端感知为失败页面

---

## 6. 前端行为

### 6.1 默认展示

前端默认展示结构化事件流，包含：

- `thinking`
- `deciding`
- `speaking`
- `memory_update`
- `final`

### 6.2 调试展示

调试模式可切换到：

- 原始日志视图
- 结构化事件流视图

### 6.3 交互边界

前端只订阅后端阶段流，不负责拼接 DeepSeek 请求，也不直连厂商接口。

---

## 7. 错误处理

### 7.1 配置读取失败
- 使用回退 Runner。
- 返回可读错误信息给后端日志。

### 7.2 DeepSeek 请求失败
- 立即回退，不阻断阶段结果。

### 7.3 流式输出异常
- 异常 chunk 记录为 `log` 事件。
- 最终结果缺关键字段时触发回退校验。

---

## 8. 测试策略

### 8.1 单元测试
- JSON 配置文件解析。
- DeepSeek 请求构造。
- 流式 chunk 归一化。
- 回退路径触发条件。

### 8.2 集成测试
- 使用模拟 JSON 配置完成一次阶段推演。
- 模拟 DeepSeek 中断，验证回退仍能返回完整结果。

### 8.3 前端测试
- 默认展示结构化事件流。
- 调试模式可切换原始日志。

---

## 9. 交付边界

第一版完成时，应该能看到：

- `config/model.json` 驱动 DeepSeek 接入。
- 阶段推演可通过 DeepSeek 流式执行。
- 前端保留结构化事件流和原始日志两种视图。
- DeepSeek 异常时系统自动回退。

不应包含：

- 环境变量配置
- 多 provider 自动切换
- 用户主动聊天接入
- YAML/TOML 配置解析
- 工具调用链

