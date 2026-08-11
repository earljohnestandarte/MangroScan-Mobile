export const FEEDBACK_DEDUPE_WINDOW_MS = 3_000;

export function feedbackKey(input: {
  dedupeKey?: string;
  message?: string;
  title: string;
  tone: string;
}): string {
  return input.dedupeKey ?? `${input.tone}:${input.title}:${input.message ?? ""}`;
}

export function shouldSuppressFeedback(
  lastSeen: ReadonlyMap<string, number>,
  key: string,
  now: number,
  windowMs = FEEDBACK_DEDUPE_WINDOW_MS,
): boolean {
  const previous = lastSeen.get(key);
  return previous !== undefined && now - previous < windowMs;
}
