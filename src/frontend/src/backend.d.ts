import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type GetSignallingResult = {
    __kind__: "ok";
    ok: SignallingState;
} | {
    __kind__: "sessionEnded";
    sessionEnded: null;
} | {
    __kind__: "notParticipant";
    notParticipant: null;
} | {
    __kind__: "videoNotEnabled";
    videoNotEnabled: null;
} | {
    __kind__: "sessionNotFound";
    sessionNotFound: null;
};
export type PollTypingResult = {
    __kind__: "notParticipant";
    notParticipant: null;
} | {
    __kind__: "partnerTyping";
    partnerTyping: boolean;
} | {
    __kind__: "sessionNotFound";
    sessionNotFound: null;
};
export type Timestamp = bigint;
export type SendMessageResult = {
    __kind__: "ok";
    ok: Message;
} | {
    __kind__: "sessionEnded";
    sessionEnded: null;
} | {
    __kind__: "notParticipant";
    notParticipant: null;
} | {
    __kind__: "sessionNotFound";
    sessionNotFound: null;
};
export type SessionId = bigint;
export interface Report {
    messageId: MessageId;
    reporterUserId: UserId;
    timestamp: Timestamp;
    sessionId: SessionId;
    reason: string;
}
export type UserId = Principal;
export interface Session {
    id: SessionId;
    status: SessionStatus;
    videoEnabled: boolean;
    userA: UserId;
    userB: UserId;
}
export type MessageId = bigint;
export interface SignallingState {
    offer?: string;
    answer?: string;
    iceCandidates: Array<string>;
}
export interface Message {
    id: MessageId;
    text: string;
    timestamp: Timestamp;
    sessionId: SessionId;
    senderId: UserId;
}
export type JoinResult = {
    __kind__: "matched";
    matched: Session;
} | {
    __kind__: "queued";
    queued: null;
};
export type PollMessagesResult = {
    __kind__: "ok";
    ok: Array<Message>;
} | {
    __kind__: "sessionEnded";
    sessionEnded: null;
} | {
    __kind__: "notParticipant";
    notParticipant: null;
} | {
    __kind__: "sessionNotFound";
    sessionNotFound: null;
};
export enum ReportResult {
    ok = "ok",
    notParticipant = "notParticipant",
    sessionNotFound = "sessionNotFound",
    messageNotFound = "messageNotFound"
}
export enum SessionStatus {
    active = "active",
    ended = "ended"
}
export enum SignallingResult {
    ok = "ok",
    sessionEnded = "sessionEnded",
    notParticipant = "notParticipant",
    videoNotEnabled = "videoNotEnabled",
    sessionNotFound = "sessionNotFound"
}
export enum SkipResult {
    notInSession = "notInSession",
    queued = "queued"
}
export enum TypingResult {
    ok = "ok",
    sessionEnded = "sessionEnded",
    notParticipant = "notParticipant",
    sessionNotFound = "sessionNotFound"
}
export interface backendInterface {
    activeUserCount(): Promise<bigint>;
    addBlockedTerm(term: string): Promise<void>;
    addIceCandidate(candidate: string): Promise<SignallingResult>;
    disconnect(): Promise<void>;
    getBlocklist(): Promise<Array<string>>;
    getMySession(): Promise<Session | null>;
    getReports(): Promise<Array<Report>>;
    getSignallingState(): Promise<GetSignallingResult>;
    joinQueue(tags: Array<string>, videoEnabled: boolean): Promise<JoinResult>;
    pollMessages(): Promise<PollMessagesResult>;
    pollTyping(): Promise<PollTypingResult>;
    removeBlockedTerm(term: string): Promise<void>;
    reportMessage(sessionId: SessionId, messageId: MessageId, reason: string): Promise<ReportResult>;
    sendMessage(text: string): Promise<SendMessageResult>;
    setAnswer(sdp: string): Promise<SignallingResult>;
    setOffer(sdp: string): Promise<SignallingResult>;
    setTyping(isTyping: boolean): Promise<TypingResult>;
    skip(tags: Array<string>, videoEnabled: boolean): Promise<SkipResult>;
}
