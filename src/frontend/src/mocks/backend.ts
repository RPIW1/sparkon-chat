import type { backendInterface } from "../backend";
import { ReportResult, SessionStatus, SignallingResult, SkipResult, TypingResult } from "../backend";

const mockSession = {
  id: BigInt(1),
  status: SessionStatus.active,
  videoEnabled: false,
  userA: { toText: () => "user-a", _isPrincipal: true } as any,
  userB: { toText: () => "user-b", _isPrincipal: true } as any,
};

const mockMessages = [
  {
    id: BigInt(1),
    text: "Hey! How's it going?",
    timestamp: BigInt(Date.now() - 60000) * BigInt(1000000),
    sessionId: BigInt(1),
    senderId: { toText: () => "user-b", _isPrincipal: true } as any,
  },
  {
    id: BigInt(2),
    text: "Pretty good! Nice to meet you 👋",
    timestamp: BigInt(Date.now() - 30000) * BigInt(1000000),
    sessionId: BigInt(1),
    senderId: { toText: () => "user-a", _isPrincipal: true } as any,
  },
  {
    id: BigInt(3),
    text: "What are you up to today?",
    timestamp: BigInt(Date.now() - 10000) * BigInt(1000000),
    sessionId: BigInt(1),
    senderId: { toText: () => "user-b", _isPrincipal: true } as any,
  },
];

export const mockBackend: backendInterface = {
  activeUserCount: async () => BigInt(342),
  addBlockedTerm: async (_term: string) => undefined,
  addIceCandidate: async (_candidate: string) => SignallingResult.ok,
  disconnect: async () => undefined,
  getBlocklist: async () => ["badword1", "badword2"],
  getMySession: async () => mockSession,
  getReports: async () => [],
  getSignallingState: async () => ({
    __kind__: "ok",
    ok: { iceCandidates: [] },
  }),
  joinQueue: async (_tags: string[], _videoEnabled: boolean) => ({
    __kind__: "matched",
    matched: mockSession,
  }),
  pollMessages: async () => ({ __kind__: "ok", ok: mockMessages }),
  pollTyping: async () => ({ __kind__: "partnerTyping", partnerTyping: false }),
  removeBlockedTerm: async (_term: string) => undefined,
  reportMessage: async (
    _sessionId: bigint,
    _messageId: bigint,
    _reason: string,
  ) => ReportResult.ok,
  sendMessage: async (text: string) => ({
    __kind__: "ok",
    ok: {
      id: BigInt(Date.now()),
      text,
      timestamp: BigInt(Date.now()) * BigInt(1000000),
      sessionId: BigInt(1),
      senderId: { toText: () => "user-a", _isPrincipal: true } as any,
    },
  }),
  setAnswer: async (_sdp: string) => SignallingResult.ok,
  setOffer: async (_sdp: string) => SignallingResult.ok,
  setTyping: async (_isTyping: boolean) => TypingResult.ok,
  skip: async (_tags: string[], _videoEnabled: boolean) => SkipResult.queued,
};
