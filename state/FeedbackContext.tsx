import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import {
  FEEDBACK_DEDUPE_WINDOW_MS,
  feedbackKey,
  shouldSuppressFeedback,
} from "../services/feedbackPolicy";

export type FeedbackTone = "success" | "error" | "warning" | "info";

export interface FeedbackAction {
  label: string;
  onPress: () => void;
}

export interface FeedbackInput {
  title: string;
  message?: string;
  tone?: FeedbackTone;
  action?: FeedbackAction;
  dedupeKey?: string;
  duration?: number;
}

export interface FeedbackMessage extends FeedbackInput {
  id: string;
  tone: FeedbackTone;
}

interface FeedbackContextValue {
  current: FeedbackMessage | null;
  dismiss: () => void;
  notify: (input: FeedbackInput) => void;
}

const FeedbackContext = createContext<FeedbackContextValue | undefined>(undefined);

export function FeedbackProvider({ children }: PropsWithChildren) {
  const [queue, setQueue] = useState<FeedbackMessage[]>([]);
  const recent = useRef(new Map<string, number>());

  const dismiss = useCallback(() => {
    setQueue((messages) => messages.slice(1));
  }, []);

  const notify = useCallback((input: FeedbackInput) => {
    const tone = input.tone ?? "info";
    const key = feedbackKey({ ...input, tone });
    const now = Date.now();
    if (shouldSuppressFeedback(recent.current, key, now)) return;

    recent.current.set(key, now);
    for (const [seenKey, timestamp] of recent.current) {
      if (now - timestamp > FEEDBACK_DEDUPE_WINDOW_MS * 4) recent.current.delete(seenKey);
    }

    setQueue((messages) => [
      ...messages,
      {
        ...input,
        dedupeKey: key,
        id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
        tone,
      },
    ]);
  }, []);

  const current = queue[0] ?? null;

  useEffect(() => {
    if (!current) return undefined;
    const timeout = setTimeout(dismiss, current.duration ?? (current.tone === "error" ? 6_000 : 4_200));
    return () => clearTimeout(timeout);
  }, [current, dismiss]);

  const value = useMemo(() => ({ current, dismiss, notify }), [current, dismiss, notify]);
  return <FeedbackContext.Provider value={value}>{children}</FeedbackContext.Provider>;
}

export function useFeedback() {
  const context = useContext(FeedbackContext);
  if (!context) throw new Error("useFeedback must be used within FeedbackProvider");
  return context;
}
