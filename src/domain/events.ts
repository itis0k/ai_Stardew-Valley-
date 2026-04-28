export function scheduleDailyEvent(input: {
  kind: string;
  participants: string[];
  location: string;
}) {
  return {
    id: `${input.kind}:${input.participants.join("-")}:${input.location}`,
    kind: input.kind,
    visibility: "public" as const,
    participants: input.participants,
    location: input.location,
    status: "scheduled" as const,
  };
}
