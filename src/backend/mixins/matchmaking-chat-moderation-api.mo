import Types     "../types/matchmaking-chat-moderation";
import Lib       "../lib/matchmaking-chat-moderation";
import List      "mo:core/List";
import Queue     "mo:core/Queue";
import Map       "mo:core/Map";
import Principal "mo:core/Principal";

mixin (
  waitingQueue : Queue.Queue<Types.WaitingUser>,
  sessions     : Map.Map<Types.SessionId, Types.SessionInternal>,
  userSessions : Map.Map<Types.UserId, Types.SessionId>,
  reports      : List.List<Types.Report>,
  blocklist    : List.List<Text>,
) {

  var nextSessionId : Types.SessionId = 0;
  var nextMessageId : Types.MessageId = 0;

  // ── Blocklist initialisation ─────────────────────────────────────────────
  // Seed common offensive terms on first use.
  // We use a flag so it runs once regardless of upgrade order.
  var blocklistSeeded : Bool = false;

  func ensureBlocklistSeeded() {
    if (blocklistSeeded) return;
    blocklistSeeded := true;
    let seedTerms = [
      "fuck", "shit", "ass", "bitch", "cunt", "dick", "pussy",
      "bastard", "asshole", "motherfucker", "nigger", "nigga",
      "faggot", "whore", "slut", "retard", "kike", "chink",
      "spic", "wetback", "tranny", "rape", "pedo", "pedophile",
      "nazi", "kill yourself", "kys",
    ];
    for (term in seedTerms.values()) {
      Lib.addBlockedTerm(blocklist, term);
    };
  };

  // ── Matchmaking ─────────────────────────────────────────────────────────

  /// Join the waiting queue with optional interest tags and video preference.
  /// Immediately matched if a compatible partner is waiting.
  public shared ({ caller }) func joinQueue(tags : [Text], videoEnabled : Bool) : async Types.JoinResult {
    ensureBlocklistSeeded();
    let (result, newId) = Lib.joinQueue(
      waitingQueue, sessions, userSessions, nextSessionId, caller, tags, videoEnabled,
    );
    nextSessionId := newId;
    result;
  };

  /// Disconnect entirely — leave queue and end any active session.
  public shared ({ caller }) func disconnect() : async () {
    Lib.disconnect(waitingQueue, sessions, userSessions, caller);
  };

  // ── Session ──────────────────────────────────────────────────────────────

  /// Skip the current partner — end session and re-join the queue.
  public shared ({ caller }) func skip(tags : [Text], videoEnabled : Bool) : async Types.SkipResult {
    let (result, newId) = Lib.skipSession(
      waitingQueue, sessions, userSessions, nextSessionId, caller, tags, videoEnabled,
    );
    nextSessionId := newId;
    result;
  };

  /// Query the caller's active session details (if any).
  public query ({ caller }) func getMySession() : async ?Types.Session {
    Lib.getSession(sessions, userSessions, caller);
  };

  // ── Messaging ────────────────────────────────────────────────────────────

  /// Send a message to the current chat partner.
  public shared ({ caller }) func sendMessage(text : Text) : async Types.SendMessageResult {
    let (result, newId) = Lib.sendMessage(
      sessions, userSessions, nextMessageId, caller, text,
    );
    nextMessageId := newId;
    result;
  };

  /// Poll all messages in the current session.
  public query ({ caller }) func pollMessages() : async Types.PollMessagesResult {
    Lib.pollMessages(sessions, userSessions, caller);
  };

  // ── Typing indicator ─────────────────────────────────────────────────────

  /// Signal typing state to the partner.
  public shared ({ caller }) func setTyping(isTyping : Bool) : async Types.TypingResult {
    Lib.setTyping(sessions, userSessions, caller, isTyping);
  };

  /// Poll whether the partner is currently typing.
  public query ({ caller }) func pollTyping() : async Types.PollTypingResult {
    Lib.pollTyping(sessions, userSessions, caller);
  };

  // ── WebRTC signalling ─────────────────────────────────────────────────────

  /// Set the SDP offer (called by the session initiator / userA side).
  public shared ({ caller }) func setOffer(sdp : Text) : async Types.SignallingResult {
    Lib.setOffer(sessions, userSessions, caller, sdp);
  };

  /// Set the SDP answer (called by the responder / userB side).
  public shared ({ caller }) func setAnswer(sdp : Text) : async Types.SignallingResult {
    Lib.setAnswer(sessions, userSessions, caller, sdp);
  };

  /// Append an ICE candidate for the calling user.
  public shared ({ caller }) func addIceCandidate(candidate : Text) : async Types.SignallingResult {
    Lib.addIceCandidate(sessions, userSessions, caller, candidate);
  };

  /// Poll the peer's signalling state (offer/answer/ICE candidates the other side set).
  public query ({ caller }) func getSignallingState() : async Types.GetSignallingResult {
    Lib.getSignallingState(sessions, userSessions, caller);
  };

  // ── Moderation ───────────────────────────────────────────────────────────

  /// Report a message with a reason.
  public shared ({ caller }) func reportMessage(
    sessionId : Types.SessionId,
    messageId : Types.MessageId,
    reason    : Text,
  ) : async Types.ReportResult {
    Lib.reportMessage(sessions, userSessions, reports, caller, sessionId, messageId, reason);
  };

  /// Retrieve all submitted reports (admin only — caller must be canister controller).
  public query ({ caller }) func getReports() : async [Types.Report] {
    // Only canister controllers can access the moderation queue
    if (not caller.isController()) {
      return [];
    };
    Lib.getReports(reports);
  };

  // ── Blocklist ────────────────────────────────────────────────────────────

  /// Add a flagged term to the blocklist (admin only).
  public shared ({ caller }) func addBlockedTerm(term : Text) : async () {
    if (not caller.isController()) {
      return;
    };
    Lib.addBlockedTerm(blocklist, term);
  };

  /// Remove a term from the blocklist (admin only).
  public shared ({ caller }) func removeBlockedTerm(term : Text) : async () {
    if (not caller.isController()) {
      return;
    };
    Lib.removeBlockedTerm(blocklist, term);
  };

  /// Fetch the full blocklist — public, no auth required.
  public query func getBlocklist() : async [Text] {
    Lib.getBlocklist(blocklist);
  };

  // ── Stats ────────────────────────────────────────────────────────────────

  /// Count of users currently active (queued or in session). No auth required.
  public query func activeUserCount() : async Nat {
    Lib.activeUserCount(waitingQueue, sessions);
  };
};
