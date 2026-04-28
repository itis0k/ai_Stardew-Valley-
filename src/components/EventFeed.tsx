import type { ReactNode } from "react";

export type TimelineEvent = {
  id: string;
  title: string;
  summary: string;
  status: "completed" | "active" | "scheduled";
};

export default function EventFeed(props: {
  events: TimelineEvent[];
  expandedEventId: string | null;
  onToggleEvent: (eventId: string) => void;
  renderDetails: (eventId: string) => ReactNode;
}) {
  return (
    <section aria-label="阶段时间线" className="panel">
      <div className="panel-header">
        <h2>阶段时间线</h2>
        <p>点击条目查看结构化细节</p>
      </div>
      <div className="timeline">
        {props.events.map((event) => {
          const expanded = props.expandedEventId === event.id;
          return (
            <article key={event.id} className={`timeline-item ${expanded ? "is-expanded" : ""}`}>
              <button type="button" className="timeline-button" onClick={() => props.onToggleEvent(event.id)}>
                <span className="timeline-title">{event.title}</span>
                <span className="timeline-summary">{event.summary}</span>
                <span className={`timeline-status status-${event.status}`}>{event.status}</span>
              </button>
              {expanded ? <div className="timeline-details">{props.renderDetails(event.id)}</div> : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
