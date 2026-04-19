import { createActor } from "@/backend";
import type {
  GetSignallingResult,
  JoinResult,
  PollMessagesResult,
  PollTypingResult,
  ReportResult,
  SendMessageResult,
  SignallingResult,
  SkipResult,
  TypingResult,
} from "@/types/chat";
import { useActor } from "@caffeineai/core-infrastructure";
/**
 * useBackend — thin wrapper around the backend actor.
 *
 * Calls are typed as the Motoko canister methods will look once bindgen
 * generates full typings. Until then, we use a typed proxy interface.
 */
import { useCallback } from "react";

/** Future shape of the backend actor methods */
interface SparkActor {
  joinQueue(tags: string[], videoEnabled: boolean): Promise<JoinResult>;
  disconnect(): Promise<void>;
  skip(tags: string[], videoEnabled: boolean): Promise<SkipResult>;
  getMySession(): Promise<unknown>;
  sendMessage(text: string): Promise<SendMessageResult>;
  pollMessages(): Promise<PollMessagesResult>;
  setTyping(isTyping: boolean): Promise<TypingResult>;
  pollTyping(): Promise<PollTypingResult>;
  reportMessage(
    sessionId: bigint,
    messageId: bigint,
    reason: string,
  ): Promise<ReportResult>;
  getBlocklist(): Promise<string[]>;
  activeUserCount(): Promise<bigint>;
  setOffer(sdp: string): Promise<SignallingResult>;
  setAnswer(sdp: string): Promise<SignallingResult>;
  addIceCandidate(candidate: string): Promise<SignallingResult>;
  getSignallingState(): Promise<GetSignallingResult>;
}

export function useBackend() {
  const { actor: rawActor, isFetching } = useActor(createActor);
  const actor = rawActor as unknown as SparkActor | null;
  const ready = !!actor && !isFetching;

  const joinQueue = useCallback(
    async (tags: string[], videoEnabled = false): Promise<JoinResult> => {
      if (!actor) return { __kind__: "Queued" };
      return actor.joinQueue(tags, videoEnabled);
    },
    [actor],
  );

  const disconnect = useCallback(async (): Promise<void> => {
    if (!actor) return;
    await actor.disconnect();
  }, [actor]);

  const skip = useCallback(
    async (tags: string[], videoEnabled = false): Promise<SkipResult> => {
      if (!actor) return { __kind__: "Queued" };
      return actor.skip(tags, videoEnabled);
    },
    [actor],
  );

  const getMySession = useCallback(async () => {
    if (!actor) return null;
    return actor.getMySession();
  }, [actor]);

  const sendMessage = useCallback(
    async (text: string): Promise<SendMessageResult> => {
      if (!actor) return { __kind__: "Error" };
      return actor.sendMessage(text);
    },
    [actor],
  );

  const pollMessages = useCallback(async (): Promise<PollMessagesResult> => {
    if (!actor) return { __kind__: "Error" };
    return actor.pollMessages();
  }, [actor]);

  const setTyping = useCallback(
    async (isTyping: boolean): Promise<TypingResult> => {
      if (!actor) return { __kind__: "Ok" };
      return actor.setTyping(isTyping);
    },
    [actor],
  );

  const pollTyping = useCallback(async (): Promise<PollTypingResult> => {
    if (!actor) return { __kind__: "Ok", isTyping: false };
    return actor.pollTyping();
  }, [actor]);

  const reportMessage = useCallback(
    async (
      sessionId: number,
      messageId: number,
      reason: string,
    ): Promise<ReportResult> => {
      if (!actor) return { __kind__: "Error" };
      return actor.reportMessage(BigInt(sessionId), BigInt(messageId), reason);
    },
    [actor],
  );

  const getBlocklist = useCallback(async (): Promise<string[]> => {
    if (!actor) return [];
    return actor.getBlocklist();
  }, [actor]);

  const activeUserCount = useCallback(async (): Promise<number> => {
    if (!actor) return 0;
    const result = await actor.activeUserCount();
    return Number(result);
  }, [actor]);

  const setOffer = useCallback(
    async (sdp: string): Promise<SignallingResult> => {
      if (!actor) return { __kind__: "Error" };
      return actor.setOffer(sdp);
    },
    [actor],
  );

  const setAnswer = useCallback(
    async (sdp: string): Promise<SignallingResult> => {
      if (!actor) return { __kind__: "Error" };
      return actor.setAnswer(sdp);
    },
    [actor],
  );

  const addIceCandidate = useCallback(
    async (candidate: string): Promise<SignallingResult> => {
      if (!actor) return { __kind__: "Error" };
      return actor.addIceCandidate(candidate);
    },
    [actor],
  );

  const getSignallingState =
    useCallback(async (): Promise<GetSignallingResult> => {
      if (!actor) return { __kind__: "Error" };
      return actor.getSignallingState();
    }, [actor]);

  return {
    ready,
    joinQueue,
    disconnect,
    skip,
    getMySession,
    sendMessage,
    pollMessages,
    setTyping,
    pollTyping,
    reportMessage,
    getBlocklist,
    activeUserCount,
    setOffer,
    setAnswer,
    addIceCandidate,
    getSignallingState,
  };
}
