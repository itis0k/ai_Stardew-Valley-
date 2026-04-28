import { useState } from "react";

export default function DecisionPanel(props: { title: string; items: string[] }) {
  const [open, setOpen] = useState(false);

  return (
    <section className="stage-section">
      <button type="button" className="stage-section-toggle" onClick={() => setOpen((current) => !current)}>
        {props.title}
      </button>
      {open ? (
        <div className="stage-section-body">
          {props.items.length > 0 ? props.items.map((item, index) => <p key={`${props.title}-${index}`}>{item}</p>) : <p>暂无内容</p>}
        </div>
      ) : null}
    </section>
  );
}
