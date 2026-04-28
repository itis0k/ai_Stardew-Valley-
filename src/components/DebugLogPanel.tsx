export default function DebugLogPanel(props: { logs: string[] }) {
  return (
    <section aria-label="调试日志" className="panel">
      <div className="panel-header">
        <h2>调试日志</h2>
        <p>记录 provider 片段和回退信息</p>
      </div>
      <pre className="debug-log">{props.logs.length > 0 ? props.logs.join("\n") : "暂无日志"}</pre>
    </section>
  );
}
