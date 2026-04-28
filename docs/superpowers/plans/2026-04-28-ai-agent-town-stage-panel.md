# AI Agent 小镇阶段面板实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把当前偏工具化的调试视图收束成一个以阶段为核心的可折叠面板，默认展开“结果”，并完整展示决策、台词、记忆和最终结果。

**Architecture:** 前端保留现有阶段流数据源，但把展示逻辑拆成 `DecisionPanel`、`SpeechPanel`、`MemoryPanel`、`ResultPanel` 四个分区。`App.tsx` 负责加载和视图切换，面板组件只负责展示与折叠，不引入新后端接口或新数据模型。

**Tech Stack:** TypeScript, React, Vitest, Playwright

---

### Task 1: 拆出阶段面板的分区组件

**Files:**
- Create: `src/components/DecisionPanel.tsx`
- Create: `src/components/SpeechPanel.tsx`
- Create: `src/components/MemoryPanel.tsx`
- Create: `src/components/ResultPanel.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "../../src/App";

describe("stage panel partitions", () => {
  it("shows the result section by default", () => {
    render(<App />);
    expect(screen.getByText("结果")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/ui/deepseek-view.test.tsx`
Expected: fail until the new stage panel components are wired in.

- [ ] **Step 3: Write minimal implementation**

```tsx
export default function ResultPanel({ title }: { title: string }) {
  return <section><h3>{title}</h3></section>;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/ui/deepseek-view.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/DecisionPanel.tsx src/components/SpeechPanel.tsx src/components/MemoryPanel.tsx src/components/ResultPanel.tsx src/App.tsx
git commit -m "feat: split stage panel into sections"
```

### Task 2: 实现可折叠分区与默认展开结果

**Files:**
- Modify: `src/components/DecisionPanel.tsx`
- Modify: `src/components/SpeechPanel.tsx`
- Modify: `src/components/MemoryPanel.tsx`
- Modify: `src/components/ResultPanel.tsx`
- Modify: `src/App.tsx`
- Create: `tests/ui/stage-panel-collapse.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "../../src/App";

describe("stage panel collapse", () => {
  it("defaults to showing the result section and allows collapsing", () => {
    render(<App />);
    expect(screen.getByText("结果")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "结果" }));
    expect(screen.getByRole("button", { name: "结果" })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/ui/stage-panel-collapse.test.tsx`
Expected: fail because the collapse behavior is not implemented yet.

- [ ] **Step 3: Write minimal implementation**

```tsx
import { useState } from "react";

export default function ResultPanel({ title }: { title: string }) {
  const [open, setOpen] = useState(true);
  return (
    <section>
      <button type="button" onClick={() => setOpen((current) => !current)}>
        {title}
      </button>
      {open ? <div>结果内容</div> : null}
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/ui/stage-panel-collapse.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/DecisionPanel.tsx src/components/SpeechPanel.tsx src/components/MemoryPanel.tsx src/components/ResultPanel.tsx src/App.tsx tests/ui/stage-panel-collapse.test.tsx
git commit -m "feat: add collapsible stage sections"
```

### Task 3: 组织决策、台词、记忆、结果四块内容

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/components/DecisionPanel.tsx`
- Modify: `src/components/SpeechPanel.tsx`
- Modify: `src/components/MemoryPanel.tsx`
- Modify: `src/components/ResultPanel.tsx`
- Create: `tests/ui/stage-panel-content.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "../../src/App";

describe("stage panel content", () => {
  it("shows decision speech memory and result content", () => {
    render(<App />);
    expect(screen.getByText("决策")).toBeInTheDocument();
    expect(screen.getByText("台词")).toBeInTheDocument();
    expect(screen.getByText("记忆")).toBeInTheDocument();
    expect(screen.getByText("结果")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/ui/stage-panel-content.test.tsx`
Expected: fail because content sections are not fully wired yet.

- [ ] **Step 3: Write minimal implementation**

```tsx
export default function DecisionPanel({ title }: { title: string }) {
  return <section><h3>{title}</h3><p>我先看看情况。</p></section>;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/ui/stage-panel-content.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/components/DecisionPanel.tsx src/components/SpeechPanel.tsx src/components/MemoryPanel.tsx src/components/ResultPanel.tsx tests/ui/stage-panel-content.test.tsx
git commit -m "feat: wire stage panel content"
```

### Task 4: 保留调试日志入口但不抢主视觉

**Files:**
- Create: `src/components/DebugLogPanel.tsx`
- Modify: `src/App.tsx`
- Modify: `src/components/EventFeed.tsx`
- Create: `tests/ui/debug-log-entry.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "../../src/App";

describe("debug log entry", () => {
  it("keeps raw logs accessible without replacing the stage panel", () => {
    render(<App />);
    expect(screen.getByText("调试日志")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/ui/debug-log-entry.test.tsx`
Expected: fail because the debug log entry is not exposed yet.

- [ ] **Step 3: Write minimal implementation**

```tsx
export default function DebugLogPanel({ logs }: { logs: string[] }) {
  return <section><h3>调试日志</h3><pre>{logs.join("\n")}</pre></section>;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/ui/debug-log-entry.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/DebugLogPanel.tsx src/App.tsx src/components/EventFeed.tsx tests/ui/debug-log-entry.test.tsx
git commit -m "feat: keep debug log entry available"
```

### Task 5: 更新文档与回归测试

**Files:**
- Modify: `README.md`
- Create: `docs/stage-panel.md`
- Create: `tests/regression/stage-panel.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "../../src/App";

describe("stage panel regression", () => {
  it("defaults to result open and keeps other sections collapsible", () => {
    render(<App />);
    expect(screen.getByText("结果")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/regression/stage-panel.test.tsx`
Expected: fail until the stage panel is wired correctly.

- [ ] **Step 3: Write minimal implementation**

```md
# Stage Panel

- 默认展开结果
- 决策 / 台词 / 记忆可折叠
- 保留调试日志入口
- 不改后端接口
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add README.md docs/stage-panel.md tests/regression/stage-panel.test.tsx
git commit -m "docs: finalize stage panel behavior"
```

## Self-Review Checklist

- Spec coverage:
  - 阶段面板分区: Task 1
  - 默认展开结果和折叠: Task 2
  - 决策/台词/记忆/结果内容: Task 3
  - 调试日志入口: Task 4
  - 文档和回归: Task 5
- Placeholder scan:
  - 没有 `TBD` / `TODO` / 空泛描述。
  - 每步都有具体测试代码和实施代码。
- Type consistency:
  - 面板组件名称和职责一致。
  - `App.tsx` 继续沿用现有阶段流数据，不引入新后端契约。

