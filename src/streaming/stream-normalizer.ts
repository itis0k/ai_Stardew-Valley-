import { normalizeStreamEvent, type StreamEvent } from "./types";

export type RawStreamChunk = {
  stage: StreamEvent["stage"];
  characterId: string;
  kind: StreamEvent["type"] | "delta";
  text: string;
};

export function normalizeChunk(input: RawStreamChunk) {
  const type = input.kind === "delta" ? "speaking" : input.kind;

  return normalizeStreamEvent({
    type,
    stage: input.stage,
    characterId: input.characterId,
    payload: { text: input.text },
  });
}
