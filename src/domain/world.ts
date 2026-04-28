import type { Character } from "./character";
import type { RelationState } from "./relations";

export type WorldState = {
  time: { day: number; hour: number; minute: number };
  characters: Character[];
  relations: Record<string, RelationState>;
};

export function createWorld(): WorldState {
  return {
    time: { day: 1, hour: 8, minute: 0 },
    characters: [
      { id: "elara", name: "Elara", role: "farmer", personality: "warm", schedule: ["field", "square", "home"] },
      { id: "noah", name: "Noah", role: "baker", personality: "calm", schedule: ["bakery", "square", "home"] },
      { id: "mira", name: "Mira", role: "librarian", personality: "curious", schedule: ["library", "square", "home"] },
      { id: "reed", name: "Reed", role: "carpenter", personality: "direct", schedule: ["workshop", "square", "home"] },
    ],
    relations: {
      "player:elara": { affection: 0, trust: 0, familiarity: 0 },
      "player:noah": { affection: 0, trust: 0, familiarity: 0 },
      "player:mira": { affection: 0, trust: 0, familiarity: 0 },
      "player:reed": { affection: 0, trust: 0, familiarity: 0 },
    },
  };
}
