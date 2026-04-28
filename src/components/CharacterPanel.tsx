export type CharacterSummary = {
  id: string;
  name: string;
  role: string;
  personality: string;
  stageSummary: string;
  relation: {
    affection: number;
    trust: number;
    familiarity: number;
  };
};

export default function CharacterPanel(props: { characters: CharacterSummary[] }) {
  return (
    <section aria-label="角色结果" className="panel">
      <div className="panel-header">
        <h2>角色结果</h2>
        <p>展示阶段推演后的结构化内容</p>
      </div>
      <div className="character-grid">
        {props.characters.map((character) => (
          <article key={character.id} className="character-card">
            <h3>{character.name}</h3>
            <p>
              {character.role} · {character.personality}
            </p>
            <p>{character.stageSummary}</p>
            <dl>
              <div>
                <dt>亲密</dt>
                <dd>{character.relation.affection}</dd>
              </div>
              <div>
                <dt>信任</dt>
                <dd>{character.relation.trust}</dd>
              </div>
              <div>
                <dt>熟悉</dt>
                <dd>{character.relation.familiarity}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}
