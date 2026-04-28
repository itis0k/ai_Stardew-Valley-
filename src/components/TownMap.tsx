import type { WorldState } from "../domain/world";
import type { AgentStage } from "../agent/stage-loop";

export default function TownMap(props: { worldTime: WorldState["time"]; stage: AgentStage }) {
  return (
    <section aria-label="小镇地图" className="panel">
      <div className="panel-header">
        <h2>小镇地图</h2>
        <p>
          第 {props.worldTime.day} 天 · {props.worldTime.hour}:{String(props.worldTime.minute).padStart(2, "0")} · {props.stage}
        </p>
      </div>
      <div className="map-grid">
        <div className="map-node">广场</div>
        <div className="map-node">田野</div>
        <div className="map-node">面包房</div>
        <div className="map-node">图书馆</div>
      </div>
    </section>
  );
}
