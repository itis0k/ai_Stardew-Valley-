export default function TownMap(props: {
  worldTime: { day: number; hour: number; minute: number };
  stage: string;
}) {
  return (
    <section aria-label="小镇状态" className="panel town-map">
      <div className="panel-header">
        <h2>小镇状态</h2>
        <p>
          第 {props.worldTime.day} 天 {String(props.worldTime.hour).padStart(2, "0")}:
          {String(props.worldTime.minute).padStart(2, "0")} · {props.stage}
        </p>
      </div>
      <div className="town-map-card">
        <div className="town-map-orb" />
        <p>阶段循环已接入 API，前端可按阶段拉取结果并展开查看。</p>
      </div>
    </section>
  );
}
