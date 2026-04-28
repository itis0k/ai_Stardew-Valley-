import type { RelationState } from "./relations";

export function updateRelation(current: RelationState, delta: Partial<RelationState>): RelationState {
  return {
    affection: current.affection + (delta.affection ?? 0),
    trust: current.trust + (delta.trust ?? 0),
    familiarity: current.familiarity + (delta.familiarity ?? 0),
  };
}
