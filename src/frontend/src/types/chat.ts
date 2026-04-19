// ─── Session & Message Types ─────────────────────────────────────────────────

export type SessionStatus =
  | "idle"
  | "queuing"
  | "matched"
  | "disconnected"
  | "error"
  | "connectionError";

export type MessageRole = "self" | "partner" | "system";

export interface Message {
  id: number;
  role: MessageRole;
  text: string;
  timestamp: number;
  filtered?: boolean;
}

export interface ChatState {
  status: SessionStatus;
  sessionId: number | null;
  messages: Message[];
  isPartnerTyping: boolean;
  isSelfTyping: boolean;
  matchedAt: number | null;
  tags: string[];
  videoEnabled: boolean;
  /** Human-readable error message surfaced to the UI */
  errorMessage?: string;
}

export type UserInterest = string;

// ─── Backend Result Shapes ────────────────────────────────────────────────────

export interface JoinResult {
  __kind__: "Queued" | "Matched";
  sessionId?: number;
}

export interface SkipResult {
  __kind__: "Queued" | "Matched" | "Error";
  sessionId?: number;
}

export interface SendMessageResult {
  __kind__: "Ok" | "Error" | "Filtered";
  messageId?: number;
}

export interface PollMessagesResult {
  __kind__: "Ok" | "Disconnected" | "Error";
  messages?: RawMessage[];
}

export interface RawMessage {
  id: number;
  text: string;
  fromPartner: boolean;
  timestamp: bigint;
}

export interface TypingResult {
  __kind__: "Ok" | "Error";
}

export interface PollTypingResult {
  __kind__: "Ok" | "Error";
  isTyping?: boolean;
}

export interface ReportResult {
  __kind__: "Ok" | "Error";
}

export interface SignallingResult {
  __kind__: "Ok" | "Error";
}

export interface GetSignallingResult {
  __kind__: "Ok" | "Error";
  offer?: string | null;
  answer?: string | null;
  iceCandidates?: string[];
}
