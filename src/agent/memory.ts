export type TownMemoryEvent = {
  kind?: string;
  participants?: string[];
  location?: string;
  summary?: string;
};

const DEFAULT_MEMORY_SUMMARY = "今天镇上很平静，没有留下特别值得记录的事情。";

function cleanText(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function formatParticipants(participants: unknown): string | undefined {
  if (!Array.isArray(participants)) return undefined;
  const names = participants
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  if (names.length === 0) return undefined;
  if (names.length === 1) return names[0];
  return `${names[0]}、${names[1]}等${names.length}人`;
}

export function summarizeTownMemory(input: {
  townName?: string;
  events?: TownMemoryEvent[] | null;
  fallback?: string;
}): string {
  try {
    const townName = cleanText(input.townName) ?? "小镇";
    const events = Array.isArray(input.events) ? input.events : [];

    if (events.length === 0) {
      return cleanText(input.fallback) ?? `${townName}：${DEFAULT_MEMORY_SUMMARY}`;
    }

    const highlights = events.slice(0, 3).map((event) => {
      const kind = cleanText(event.kind) ?? "事件";
      const summary = cleanText(event.summary);
      const participants = formatParticipants(event.participants);
      const location = cleanText(event.location);

      const pieces = [kind];
      if (participants) pieces.push(participants);
      if (location) pieces.push(`在${location}`);

      const prefix = pieces.join(" ");
      return summary ? `${prefix}，${summary}` : prefix;
    });

    return `${townName}的记忆摘要：${highlights.join("；")}。`;
  } catch {
    return cleanText(input.fallback) ?? DEFAULT_MEMORY_SUMMARY;
  }
}

