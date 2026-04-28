import type { Character } from "./character";
import type { RelationState } from "./relations";

export type DecideActionInput = {
  character: Character;
  worldTime: { day: number; hour: number; minute: number };
  relation: RelationState;
};

export function decideAction(input: DecideActionInput) {
  const result =
    input.relation.trust >= 5
      ? { action: "talk", target: "player" }
      : { action: "work", target: input.character.schedule[0] ?? "home" };
  return {
    kind: result.action === "talk" ? "talk" : "work",
    target: result.target,
  };
}
