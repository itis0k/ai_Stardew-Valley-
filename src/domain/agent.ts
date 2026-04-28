export function decideAction(input: {
  character: { id: string; name: string; role: string; personality: string; schedule: string[] };
  worldTime: { day: number; hour: number; minute: number };
  relation: { affection: number; trust: number; familiarity: number };
}) {
  if (input.relation.trust >= 5) {
    return { kind: "talk", target: "player" as const };
  }
  return { kind: "work", target: input.character.schedule[0] };
}
