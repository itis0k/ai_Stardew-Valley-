export type SpeechCharacter = {
  name?: string;
  role?: string;
  personality?: string;
};

export type SpeechContext = {
  location?: string;
  mood?: string;
  memorySummary?: string;
  topic?: string;
};

const DEFAULT_SPEECH = "嗯，我先去忙手头的事情。";

function cleanText(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function chooseSpeechTone(personality?: string, mood?: string) {
  const text = `${personality ?? ""} ${mood ?? ""}`.toLowerCase();
  if (text.includes("warm") || text.includes("friendly") || text.includes("开心")) return "温和";
  if (text.includes("direct") || text.includes("firm") || text.includes("认真")) return "干脆";
  if (text.includes("curious") || text.includes("thoughtful") || text.includes("好奇")) return "好奇";
  return "平静";
}

export function generateSpeech(input: {
  character?: SpeechCharacter | null;
  context?: SpeechContext | null;
  fallback?: string;
}): string {
  try {
    const character = input.character ?? {};
    const context = input.context ?? {};

    const name = cleanText(character.name) ?? "居民";
    const role = cleanText(character.role) ?? "小镇成员";
    const location = cleanText(context.location);
    const mood = cleanText(context.mood);
    const topic = cleanText(context.topic);
    const memorySummary = cleanText(context.memorySummary);
    const tone = chooseSpeechTone(cleanText(character.personality), mood);

    const fragments = [`${name}（${role}）`, `${tone}地说`];

    if (topic) {
      fragments.push(`关于${topic}`);
    }
    if (location) {
      fragments.push(`在${location}`);
    }

    let speech = `${fragments.join("，")}：`;
    if (memorySummary) {
      speech += `我还记得${memorySummary}。`;
    } else {
      speech += "今天先把眼前的事做好。";
    }

    if (input.fallback && cleanText(input.fallback)) {
      return speech;
    }

    return speech;
  } catch {
    return cleanText(input.fallback) ?? DEFAULT_SPEECH;
  }
}

