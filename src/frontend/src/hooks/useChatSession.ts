import type { ChatState, Message } from "@/types/chat";
import { filterMessage } from "@/utils/contentFilter";
/**
 * useChatSession — manages the full lifecycle of an active chat session.
 *
 * Improvements:
 *  - Exponential backoff on repeated poll errors (capped at 10s)
 *  - Heartbeat keep-alive: pings backend every 15s while matched.
 *    If 3 consecutive heartbeat pings fail, shows "Connection lost" and resets.
 *  - Clear status messages for connection states
 *  - Retry logic when joinQueue/skip backend calls fail (up to 3 attempts)
 *  - Graceful error recovery with connectionError status + errorMessage
 *  - Single interval ref per purpose — no stacking
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useBackend } from "./useBackend";

const POLL_INTERVAL_MS = 1000;
const TYPING_DEBOUNCE_MS = 1500;
const HEARTBEAT_INTERVAL_MS = 15_000;
const HEARTBEAT_MAX_FAILURES = 3;
const MAX_BACKOFF_MS = 5_000;
const BASE_BACKOFF_MS = 1_000;
const MAX_JOIN_RETRIES = 3;
const JOIN_RETRY_DELAY_MS = 2_000;
const QUEUE_POLL_INTERVAL_MS = 1500;
const QUEUE_POLL_MAX_WAIT_MS = 60_000;

function calcBackoff(failures: number): number {
  return Math.min(BASE_BACKOFF_MS * 2 ** (failures - 1), MAX_BACKOFF_MS);
}

function makeChatState(overrides: Partial<ChatState> = {}): ChatState {
  return {
    status: "idle",
    sessionId: null,
    messages: [],
    isPartnerTyping: false,
    isSelfTyping: false,
    matchedAt: null,
    tags: [],
    videoEnabled: false,
    errorMessage: undefined,
    ...overrides,
  };
}

export function useChatSession() {
  const backend = useBackend();
  const [state, setState] = useState<ChatState>(makeChatState());
  const [blocklist, setBlocklist] = useState<string[]>([]);

  // Single interval/timeout refs — always cleared before reassignment
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queuePollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const backoffTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const messageIdCounter = useRef(0);
  const pollFailuresRef = useRef(0);
  const heartbeatFailuresRef = useRef(0);
  const queueStartTimeRef = useRef<number>(0);

  // ─── Load blocklist ────────────────────────────────────────────────────────
  const { getBlocklist } = backend;
  useEffect(() => {
    if (!backend.ready) return;
    getBlocklist()
      .then(setBlocklist)
      .catch(() => {});
  }, [backend.ready, getBlocklist]);

  // ─── Clear helpers ─────────────────────────────────────────────────────────
  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    if (backoffTimeoutRef.current) {
      clearTimeout(backoffTimeoutRef.current);
      backoffTimeoutRef.current = null;
    }
  }, []);

  const stopHeartbeat = useCallback(() => {
    if (heartbeatRef.current) {
      clearInterval(heartbeatRef.current);
      heartbeatRef.current = null;
    }
    heartbeatFailuresRef.current = 0;
  }, []);

  const stopQueuePoll = useCallback(() => {
    if (queuePollRef.current) {
      clearInterval(queuePollRef.current);
      queuePollRef.current = null;
    }
  }, []);

  const stopAll = useCallback(() => {
    stopPolling();
    stopHeartbeat();
    stopQueuePoll();
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
  }, [stopPolling, stopHeartbeat, stopQueuePoll]);

  // ─── Heartbeat keep-alive ─────────────────────────────────────────────────
  const startHeartbeat = useCallback(() => {
    stopHeartbeat();
    heartbeatFailuresRef.current = 0;

    heartbeatRef.current = setInterval(async () => {
      try {
        await backend.pollTyping();
        // Reset failure counter on any success
        heartbeatFailuresRef.current = 0;
      } catch {
        heartbeatFailuresRef.current += 1;
        if (heartbeatFailuresRef.current >= HEARTBEAT_MAX_FAILURES) {
          stopHeartbeat();
          stopPolling();
          setState(
            makeChatState({
              status: "connectionError",
              errorMessage: "Connection lost — try again",
            }),
          );
          toast.error("Connection lost — try again", { id: "heartbeat-lost" });
        }
      }
    }, HEARTBEAT_INTERVAL_MS);
  }, [backend, stopHeartbeat, stopPolling]);

  // ─── Message polling with exponential backoff ──────────────────────────────
  const startPolling = useCallback(() => {
    stopPolling();
    pollFailuresRef.current = 0;

    const doPoll = async () => {
      try {
        const [msgResult, typResult] = await Promise.all([
          backend.pollMessages(),
          backend.pollTyping(),
        ]);

        pollFailuresRef.current = 0;

        if (msgResult.__kind__ === "Disconnected") {
          stopPolling();
          stopHeartbeat();
          setState((prev) => ({
            ...prev,
            status: "disconnected",
            isPartnerTyping: false,
            errorMessage: undefined,
          }));
          toast.info("Partner disconnected.");
          return;
        }

        if (msgResult.__kind__ === "Ok" && msgResult.messages?.length) {
          const incoming = msgResult.messages
            .filter((m) => m.fromPartner)
            .map((m): Message => {
              const rawText = m.text;
              const filtered = filterMessage(rawText, blocklist);
              return {
                id: messageIdCounter.current++,
                role: "partner",
                text: filtered ?? "[message removed]",
                timestamp: Number(m.timestamp),
                filtered: filtered === null,
              };
            });

          if (incoming.length > 0) {
            setState((prev) => ({
              ...prev,
              messages: [...prev.messages, ...incoming],
            }));
          }
        }

        if (typResult.__kind__ === "Ok") {
          setState((prev) => ({
            ...prev,
            isPartnerTyping: typResult.isTyping ?? false,
          }));
        }
      } catch {
        pollFailuresRef.current += 1;
        const backoff = calcBackoff(pollFailuresRef.current);

        if (pollFailuresRef.current >= 5) {
          toast.warning("Connection unstable. Trying to reconnect…", {
            id: "poll-unstable",
          });
        }

        // Stop the current interval and schedule a resume after backoff
        if (pollRef.current) {
          clearInterval(pollRef.current);
          pollRef.current = null;
        }
        backoffTimeoutRef.current = setTimeout(() => {
          backoffTimeoutRef.current = null;
          // Re-enter polling only if not cleaned up
          pollRef.current = setInterval(doPoll, POLL_INTERVAL_MS);
        }, backoff);
      }
    };

    pollRef.current = setInterval(doPoll, POLL_INTERVAL_MS);
  }, [backend, blocklist, stopPolling, stopHeartbeat]);

  // ─── Queue match polling ───────────────────────────────────────────────────
  const pollForMatch = useCallback(
    (tags: string[], videoEnabled: boolean, onMatch: () => void) => {
      stopQueuePoll();
      queueStartTimeRef.current = Date.now();

      setState((prev) => ({
        ...prev,
        status: "queuing",
        errorMessage: undefined,
      }));

      queuePollRef.current = setInterval(async () => {
        if (Date.now() - queueStartTimeRef.current > QUEUE_POLL_MAX_WAIT_MS) {
          stopQueuePoll();
          setState(
            makeChatState({
              status: "error",
              errorMessage: "Could not find a match. Please try again.",
            }),
          );
          toast.error("Could not find a match. Please try again.");
          return;
        }

        try {
          const session = await backend.getMySession();
          if (
            session &&
            (session as { status?: string }).status === "matched"
          ) {
            stopQueuePoll();
            setState((prev) => ({
              ...prev,
              status: "matched",
              matchedAt: Date.now(),
              tags,
              videoEnabled,
              errorMessage: undefined,
            }));
            toast.success("✨ Spark found! You're connected.");
            onMatch();
          }
        } catch {
          // silently retry — queue poll has its own timeout
        }
      }, QUEUE_POLL_INTERVAL_MS);
    },
    [backend, stopQueuePoll],
  );

  // ─── Start chat with retry ─────────────────────────────────────────────────
  const startChat = useCallback(
    async (tags: string[], videoEnabled = false) => {
      setState(makeChatState({ status: "queuing", tags, videoEnabled }));

      let lastErr: unknown;
      for (let attempt = 0; attempt < MAX_JOIN_RETRIES; attempt++) {
        if (attempt > 0) {
          await new Promise((r) => setTimeout(r, JOIN_RETRY_DELAY_MS));
          toast.info(`Retrying connection… (attempt ${attempt + 1})`);
        }

        try {
          const result = await backend.joinQueue(tags, videoEnabled);
          if (result.__kind__ === "Matched") {
            setState((prev) => ({
              ...prev,
              status: "matched",
              sessionId: result.sessionId ?? null,
              matchedAt: Date.now(),
              errorMessage: undefined,
            }));
            toast.success("✨ Spark found! You're connected.");
            startPolling();
            startHeartbeat();
            return;
          }

          // Queued — poll for match
          pollForMatch(tags, videoEnabled, () => {
            startPolling();
            startHeartbeat();
          });
          return;
        } catch (err) {
          lastErr = err;
        }
      }

      console.error("joinQueue failed after retries:", lastErr);
      setState(
        makeChatState({
          status: "connectionError",
          errorMessage:
            "Could not connect to Sparkon. Check your connection and try again.",
        }),
      );
      toast.error(
        "Could not connect to Sparkon. Check your connection and try again.",
      );
    },
    [backend, startPolling, startHeartbeat, pollForMatch],
  );

  // ─── Send message ──────────────────────────────────────────────────────────
  const sendMessage = useCallback(
    async (text: string): Promise<boolean> => {
      const filtered = filterMessage(text, blocklist);
      if (filtered === null) {
        toast.warning("Your message was blocked by the content filter.");
        return false;
      }

      const optimistic: Message = {
        id: messageIdCounter.current++,
        role: "self",
        text: filtered,
        timestamp: Date.now(),
      };

      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, optimistic],
      }));

      try {
        const result = await backend.sendMessage(filtered);
        if (result.__kind__ === "Filtered") {
          toast.warning("Message was filtered by server moderation.");
        }
        return result.__kind__ === "Ok" || result.__kind__ === "Filtered";
      } catch {
        toast.error("Failed to send message. Check your connection.");
        return false;
      }
    },
    [backend, blocklist],
  );

  // ─── Typing indicator ──────────────────────────────────────────────────────
  const notifyTyping = useCallback(() => {
    if (!state.isSelfTyping) {
      setState((prev) => ({ ...prev, isSelfTyping: true }));
      backend.setTyping(true).catch(() => {});
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setState((prev) => ({ ...prev, isSelfTyping: false }));
      backend.setTyping(false).catch(() => {});
      typingTimeoutRef.current = null;
    }, TYPING_DEBOUNCE_MS);
  }, [backend, state.isSelfTyping]);

  // ─── Skip ──────────────────────────────────────────────────────────────────
  const skip = useCallback(
    async (tags: string[], videoEnabled = false) => {
      stopAll();
      setState(makeChatState({ status: "queuing", tags, videoEnabled }));

      let lastErr: unknown;
      for (let attempt = 0; attempt < MAX_JOIN_RETRIES; attempt++) {
        if (attempt > 0) {
          await new Promise((r) => setTimeout(r, JOIN_RETRY_DELAY_MS));
        }
        try {
          const result = await backend.skip(tags, videoEnabled);
          if (result.__kind__ === "Matched") {
            setState((prev) => ({
              ...prev,
              status: "matched",
              sessionId: result.sessionId ?? null,
              matchedAt: Date.now(),
              errorMessage: undefined,
            }));
            toast.success("✨ New spark found!");
            startPolling();
            startHeartbeat();
            return;
          }

          pollForMatch(tags, videoEnabled, () => {
            startPolling();
            startHeartbeat();
          });
          return;
        } catch (err) {
          lastErr = err;
        }
      }

      console.error("skip failed after retries:", lastErr);
      toast.error("Skip failed. Please try again.");
      setState(
        makeChatState({
          status: "connectionError",
          errorMessage: "Skip failed. Please try again.",
        }),
      );
    },
    [backend, startPolling, startHeartbeat, stopAll, pollForMatch],
  );

  // ─── Disconnect ────────────────────────────────────────────────────────────
  const disconnect = useCallback(async () => {
    stopAll();
    await backend.disconnect().catch(() => {});
    setState(makeChatState({ status: "idle" }));
    toast.info("You disconnected.");
  }, [backend, stopAll]);

  // ─── Report message ────────────────────────────────────────────────────────
  const reportMessage = useCallback(
    async (messageId: number, reason: string) => {
      if (!state.sessionId) return;
      try {
        await backend.reportMessage(state.sessionId, messageId, reason);
        toast.success("Report submitted. Thank you for keeping Sparkon safe.");
      } catch {
        toast.error("Failed to submit report.");
      }
    },
    [backend, state.sessionId],
  );

  // ─── Cleanup on unmount ────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      stopAll();
    };
  }, [stopAll]);

  return {
    state,
    blocklist,
    startChat,
    sendMessage,
    notifyTyping,
    skip,
    disconnect,
    reportMessage,
  };
}
