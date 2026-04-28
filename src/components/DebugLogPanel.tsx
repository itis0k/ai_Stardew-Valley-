export default function DebugLogPanel(props: { logs: string[] }) {
  return (
    <section className="panel" aria-label="调试日志">
      <div className="panel-header">
        <h2>调试日志</h2>
        <p>原始阶段日志仅作为调试入口，不占主视觉</p>
      </div>
      {props.logs.length > 0 ? <pre className="debug-log">{props.logs.join("\n")}</pre> : <p>暂无日志</p>}
    </section>
  );
}
