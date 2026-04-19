module {
  // ── Common identifiers ────────────────────────────────────────────────────
  public type UserId    = Principal;
  public type SessionId = Nat;
  public type MessageId = Nat;
  public type Timestamp = Int;   // nanoseconds, Time.now()

  // ── Queue / matching ──────────────────────────────────────────────────────
  public type WaitingUser = {
    userId      : UserId;
    tags        : [Text];
    joinedAt    : Timestamp;
    videoEnabled : Bool;
  };

  // ── Session ───────────────────────────────────────────────────────────────
  public type SessionStatus = {
    #active;
    #ended;
  };

  public type Message = {
    id        : MessageId;
    sessionId : SessionId;
    senderId  : UserId;
    text      : Text;
    timestamp : Timestamp;
  };

  // Internal session — holds mutable state
  public type SessionInternal = {
    id        : SessionId;
    userA     : UserId;
    userB     : UserId;
    var status              : SessionStatus;
    var messages            : [Message];        // ephemeral; cleared on end
    var typingA             : Bool;
    var typingB             : Bool;
    videoEnabled            : Bool;             // true iff both users opted in
    var offer               : ?Text;            // SDP offer (set by userA or whichever calls first)
    var answer              : ?Text;            // SDP answer (set by userB or responder)
    var userAIceCandidates  : [Text];
    var userBIceCandidates  : [Text];
  };

  // Public API projection — no var fields, no mutable containers
  public type Session = {
    id           : SessionId;
    userA        : UserId;
    userB        : UserId;
    status       : SessionStatus;
    videoEnabled : Bool;
  };

  // Signalling state returned to a caller — contains what the PEER set
  public type SignallingState = {
    offer          : ?Text;
    answer         : ?Text;
    iceCandidates  : [Text];
  };

  // ── Moderation ────────────────────────────────────────────────────────────
  public type Report = {
    sessionId      : SessionId;
    reporterUserId : UserId;
    messageId      : MessageId;
    reason         : Text;
    timestamp      : Timestamp;
  };

  // ── Results ───────────────────────────────────────────────────────────────
  public type JoinResult = {
    #queued;
    #matched : Session;
  };

  public type SendMessageResult = {
    #ok    : Message;
    #sessionNotFound;
    #notParticipant;
    #sessionEnded;
  };

  public type SkipResult = {
    #queued;
    #notInSession;
  };

  public type ReportResult = {
    #ok;
    #sessionNotFound;
    #messageNotFound;
    #notParticipant;
  };

  public type TypingResult = {
    #ok;
    #sessionNotFound;
    #notParticipant;
    #sessionEnded;
  };

  public type PollTypingResult = {
    #partnerTyping  : Bool;
    #sessionNotFound;
    #notParticipant;
  };

  public type PollMessagesResult = {
    #ok       : [Message];
    #sessionNotFound;
    #notParticipant;
    #sessionEnded;
  };

  public type SignallingResult = {
    #ok;
    #sessionNotFound;
    #notParticipant;
    #sessionEnded;
    #videoNotEnabled;
  };

  public type GetSignallingResult = {
    #ok    : SignallingState;
    #sessionNotFound;
    #notParticipant;
    #sessionEnded;
    #videoNotEnabled;
  };
};
