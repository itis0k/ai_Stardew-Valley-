import type { ReactNode } from "react";
import type { StructuredStageEvent } from "../streaming/types";

export default function EventFeed(props: {
  events: StructuredStageEvent[];
  expandedEventId: string | null;
  onToggleEvent: (eventId: string) => void;
  renderDetails: (eventId: string) => ReactNode;
}) {
  return (
    <section aria-label="阶段事件流" className="panel">
      <div className="panel-header">
        <h2>阶段事件流</h2>
        <p>默认展示结构化阶段事件，点击可展开最终结果</p>
      </div>
      <div className="timeline">
        {props.events.map((event) => {
          const expanded = props.expandedEventId === event.id;
          const summary = String(event.payload.summary ?? "");
          const title = String(event.payload.title ?? event.type);
          return (
            <article key={event.id} className={`timeline-item ${expanded ? "is-expanded" : ""}`}>
              <button
                type="button"
                className={`timeline-button event-${event.type}`}
                onClick={() => props.onToggleEvent(event.id)}
              >
                <span className="timeline-title">{title}</span>
                <span className="timeline-summary">{summary}</span>
                <span className="timeline-status status-completed">{event.type}</span>
              </button>
              {expanded ? <div className="timeline-details">{props.renderDetails(event.id)}</div> : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
