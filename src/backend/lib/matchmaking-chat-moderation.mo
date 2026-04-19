import Types     "../types/matchmaking-chat-moderation";
import List      "mo:core/List";
import Queue     "mo:core/Queue";
import Map       "mo:core/Map";
import Time      "mo:core/Time";
import Array     "mo:core/Array";
import Principal "mo:core/Principal";

module {
  // ── Internal helpers ─────────────────────────────────────────────────────

  /// Project a SessionInternal to the public Session type.
  func toPublicSession(s : Types.SessionInternal) : Types.Session {
    { id = s.id; userA = s.userA; userB = s.userB; status = s.status; videoEnabled = s.videoEnabled };
  };

  /// End a session by marking it #ended, clearing messages and signalling state.
  func endSession(session : Types.SessionInternal) {
    session.status              := #ended;
    session.messages            := [];
    session.typingA             := false;
    session.typingB             := false;
    session.offer               := null;
    session.answer              := null;
    session.userAIceCandidates  := [];
    session.userBIceCandidates  := [];
  };

  /// Remove a user from the waiting queue (filter out by userId).
  func removeFromQueue(
    waitingQueue : Queue.Queue<Types.WaitingUser>,
    userId       : Types.UserId,
  ) {
    let filtered = waitingQueue.filter(func(w : Types.WaitingUser) : Bool {
      not Principal.equal(w.userId, userId)
    });
    waitingQueue.clear();
    filtered.forEach(func(w : Types.WaitingUser) {
      waitingQueue.pushBack(w);
    });
  };

  /// Find and remove the first waiting user that is not `caller`.
  /// Scans the entire queue so the caller's own entry does not block others.
  /// Returns the matched user if found.
  func popMatchCandidate(
    waitingQueue : Queue.Queue<Types.WaitingUser>,
    caller       : Types.UserId,
  ) : ?Types.WaitingUser {
    // Find the first non-caller entry
    let candidate = waitingQueue.values().find(func(w : Types.WaitingUser) : Bool {
      not Principal.equal(w.userId, caller)
    });
    switch (candidate) {
      case null null;
      case (?matched) {
        // Remove the matched entry from the queue (keep all others including caller)
        let remaining = waitingQueue.filter(func(w : Types.WaitingUser) : Bool {
          not Principal.equal(w.userId, matched.userId)
        });
        waitingQueue.clear();
        remaining.forEach(func(w : Types.WaitingUser) {
          waitingQueue.pushBack(w);
        });
        ?matched;
      };
    };
  };

  // ── Matchmaking ───────────────────────────────────────────────────────────

  /// Add a user to the waiting queue with optional interest tags and video preference.
  /// Returns (JoinResult, nextSessionId) so caller can update the counter.
  public func joinQueue(
    waitingQueue  : Queue.Queue<Types.WaitingUser>,
    sessions      : Map.Map<Types.SessionId, Types.SessionInternal>,
    userSessions  : Map.Map<Types.UserId, Types.SessionId>,
    nextSessionId : Nat,
    caller        : Types.UserId,
    tags          : [Text],
    videoEnabled  : Bool,
  ) : (Types.JoinResult, Nat) {
    // If caller is already in an active session, ignore the join request
    switch (userSessions.get(caller)) {
      case (?sid) {
        switch (sessions.get(sid)) {
          case (?s) {
            if (s.status == #active) {
              return (#matched(toPublicSession(s)), nextSessionId);
            };
          };
          case null {};
        };
      };
      case null {};
    };

    // Sweep stale queue entries (older than 90 seconds) before matching
    let now = Time.now();
    let staleCutoff : Int = 90_000_000_000; // 90 seconds in nanoseconds
    let fresh = waitingQueue.filter(func(w : Types.WaitingUser) : Bool {
      (now - w.joinedAt) < staleCutoff
    });
    waitingQueue.clear();
    fresh.forEach(func(w : Types.WaitingUser) {
      waitingQueue.pushBack(w);
    });

    // Try to match with a waiting user
    switch (popMatchCandidate(waitingQueue, caller)) {
      case (?partner) {
        let sessionId = nextSessionId;
        let bothVideo = partner.videoEnabled and videoEnabled;
        let newSession : Types.SessionInternal = {
          id                       = sessionId;
          userA                    = partner.userId;
          userB                    = caller;
          var status               = #active;
          var messages             = [];
          var typingA              = false;
          var typingB              = false;
          videoEnabled             = bothVideo;
          var offer                = null;
          var answer               = null;
          var userAIceCandidates   = [];
          var userBIceCandidates   = [];
        };
        sessions.add(sessionId, newSession);
        userSessions.add(partner.userId, sessionId);
        userSessions.add(caller, sessionId);
        (#matched(toPublicSession(newSession)), nextSessionId + 1);
      };
      case null {
        // No suitable partner — add caller to queue
        // Remove any stale queue entry for caller first
        removeFromQueue(waitingQueue, caller);
        waitingQueue.pushBack({
          userId       = caller;
          tags         = tags;
          joinedAt     = Time.now();
          videoEnabled = videoEnabled;
        });
        (#queued, nextSessionId);
      };
    };
  };

  /// Remove a user from the waiting queue (does not end any active session).
  public func leaveQueue(
    waitingQueue : Queue.Queue<Types.WaitingUser>,
    caller       : Types.UserId,
  ) : () {
    removeFromQueue(waitingQueue, caller);
  };

  // ── Session management ────────────────────────────────────────────────────

  /// Look up the active session for a user.
  public func getSession(
    sessions     : Map.Map<Types.SessionId, Types.SessionInternal>,
    userSessions : Map.Map<Types.UserId, Types.SessionId>,
    caller       : Types.UserId,
  ) : ?Types.Session {
    switch (userSessions.get(caller)) {
      case null null;
      case (?sid) {
        switch (sessions.get(sid)) {
          case null null;
          case (?s) {
            if (s.status == #active) { ?toPublicSession(s) } else { null };
          };
        };
      };
    };
  };

  /// End the current session for a user and re-queue (skip).
  /// Returns (SkipResult, nextSessionId).
  public func skipSession(
    waitingQueue  : Queue.Queue<Types.WaitingUser>,
    sessions      : Map.Map<Types.SessionId, Types.SessionInternal>,
    userSessions  : Map.Map<Types.UserId, Types.SessionId>,
    nextSessionId : Nat,
    caller        : Types.UserId,
    tags          : [Text],
    videoEnabled  : Bool,
  ) : (Types.SkipResult, Nat) {
    // End current session if any
    switch (userSessions.get(caller)) {
      case null {
        // Not in a session — just re-queue
        removeFromQueue(waitingQueue, caller);
        waitingQueue.pushBack({ userId = caller; tags = tags; joinedAt = Time.now(); videoEnabled = videoEnabled });
        return (#queued, nextSessionId);
      };
      case (?sid) {
        switch (sessions.get(sid)) {
          case null {
            // stale mapping
            userSessions.remove(caller);
          };
          case (?s) {
            if (s.status == #active) {
              endSession(s);
            };
          };
        };
        userSessions.remove(caller);
      };
    };
    // Re-join queue
    removeFromQueue(waitingQueue, caller);
    waitingQueue.pushBack({ userId = caller; tags = tags; joinedAt = Time.now(); videoEnabled = videoEnabled });
    (#queued, nextSessionId);
  };

  /// Disconnect a user entirely — end session and remove from queue.
  public func disconnect(
    waitingQueue : Queue.Queue<Types.WaitingUser>,
    sessions     : Map.Map<Types.SessionId, Types.SessionInternal>,
    userSessions : Map.Map<Types.UserId, Types.SessionId>,
    caller       : Types.UserId,
  ) : () {
    // End active session if any
    switch (userSessions.get(caller)) {
      case null {};
      case (?sid) {
        switch (sessions.get(sid)) {
          case null {};
          case (?s) {
            if (s.status == #active) {
              endSession(s);
            };
          };
        };
        userSessions.remove(caller);
      };
    };
    // Remove from waiting queue
    removeFromQueue(waitingQueue, caller);
  };

  // ── Messaging ─────────────────────────────────────────────────────────────

  /// Send a message in the caller's active session.
  /// Returns (SendMessageResult, nextMessageId).
  public func sendMessage(
    sessions      : Map.Map<Types.SessionId, Types.SessionInternal>,
    userSessions  : Map.Map<Types.UserId, Types.SessionId>,
    nextMessageId : Nat,
    caller        : Types.UserId,
    text          : Text,
  ) : (Types.SendMessageResult, Nat) {
    switch (userSessions.get(caller)) {
      case null { (#sessionNotFound, nextMessageId) };
      case (?sid) {
        switch (sessions.get(sid)) {
          case null { (#sessionNotFound, nextMessageId) };
          case (?s) {
            if (s.status == #ended) {
              return (#sessionEnded, nextMessageId);
            };
            let isParticipant = Principal.equal(s.userA, caller) or Principal.equal(s.userB, caller);
            if (not isParticipant) {
              return (#notParticipant, nextMessageId);
            };
            let msg : Types.Message = {
              id        = nextMessageId;
              sessionId = sid;
              senderId  = caller;
              text      = text;
              timestamp = Time.now();
            };
            s.messages := s.messages.concat([msg]);
            (#ok(msg), nextMessageId + 1);
          };
        };
      };
    };
  };

  /// Poll for all messages in the caller's active session.
  public func pollMessages(
    sessions     : Map.Map<Types.SessionId, Types.SessionInternal>,
    userSessions : Map.Map<Types.UserId, Types.SessionId>,
    caller       : Types.UserId,
  ) : Types.PollMessagesResult {
    switch (userSessions.get(caller)) {
      case null { #sessionNotFound };
      case (?sid) {
        switch (sessions.get(sid)) {
          case null { #sessionNotFound };
          case (?s) {
            let isParticipant = Principal.equal(s.userA, caller) or Principal.equal(s.userB, caller);
            if (not isParticipant) { return #notParticipant };
            if (s.status == #ended) { return #sessionEnded };
            #ok(s.messages);
          };
        };
      };
    };
  };

  // ── Typing indicator ──────────────────────────────────────────────────────

  /// Signal that the caller is (or stopped) typing.
  public func setTyping(
    sessions     : Map.Map<Types.SessionId, Types.SessionInternal>,
    userSessions : Map.Map<Types.UserId, Types.SessionId>,
    caller       : Types.UserId,
    isTyping     : Bool,
  ) : Types.TypingResult {
    switch (userSessions.get(caller)) {
      case null { #sessionNotFound };
      case (?sid) {
        switch (sessions.get(sid)) {
          case null { #sessionNotFound };
          case (?s) {
            if (s.status == #ended) { return #sessionEnded };
            let isParticipant = Principal.equal(s.userA, caller) or Principal.equal(s.userB, caller);
            if (not isParticipant) { return #notParticipant };
            if (Principal.equal(s.userA, caller)) {
              s.typingA := isTyping;
            } else {
              s.typingB := isTyping;
            };
            #ok;
          };
        };
      };
    };
  };

  /// Poll whether the partner is typing.
  public func pollTyping(
    sessions     : Map.Map<Types.SessionId, Types.SessionInternal>,
    userSessions : Map.Map<Types.UserId, Types.SessionId>,
    caller       : Types.UserId,
  ) : Types.PollTypingResult {
    switch (userSessions.get(caller)) {
      case null { #sessionNotFound };
      case (?sid) {
        switch (sessions.get(sid)) {
          case null { #sessionNotFound };
          case (?s) {
            let isParticipant = Principal.equal(s.userA, caller) or Principal.equal(s.userB, caller);
            if (not isParticipant) { return #notParticipant };
            // Return the partner's typing state
            let partnerTyping = if (Principal.equal(s.userA, caller)) { s.typingB } else { s.typingA };
            #partnerTyping(partnerTyping);
          };
        };
      };
    };
  };

  // ── WebRTC signalling ────────────────────────────────────────────────────

  /// Helper: resolve the session for caller, returning the internal record or an error.
  func resolveActiveSession(
    sessions     : Map.Map<Types.SessionId, Types.SessionInternal>,
    userSessions : Map.Map<Types.UserId, Types.SessionId>,
    caller       : Types.UserId,
  ) : { #ok : Types.SessionInternal; #sessionNotFound; #notParticipant; #sessionEnded; #videoNotEnabled } {
    switch (userSessions.get(caller)) {
      case null { #sessionNotFound };
      case (?sid) {
        switch (sessions.get(sid)) {
          case null { #sessionNotFound };
          case (?s) {
            if (s.status == #ended) { return #sessionEnded };
            let isParticipant = Principal.equal(s.userA, caller) or Principal.equal(s.userB, caller);
            if (not isParticipant) { return #notParticipant };
            if (not s.videoEnabled) { return #videoNotEnabled };
            #ok(s);
          };
        };
      };
    };
  };

  /// Set the SDP offer for this session. Caller must be userA (the initiator).
  /// In practice any participant can set the offer on first call; we store it once.
  public func setOffer(
    sessions     : Map.Map<Types.SessionId, Types.SessionInternal>,
    userSessions : Map.Map<Types.UserId, Types.SessionId>,
    caller       : Types.UserId,
    sdp          : Text,
  ) : Types.SignallingResult {
    switch (resolveActiveSession(sessions, userSessions, caller)) {
      case (#ok(s)) {
        s.offer := ?sdp;
        #ok;
      };
      case (#sessionNotFound) { #sessionNotFound };
      case (#notParticipant)  { #notParticipant  };
      case (#sessionEnded)    { #sessionEnded    };
      case (#videoNotEnabled) { #videoNotEnabled };
    };
  };

  /// Set the SDP answer for this session. Caller must be userB (the responder).
  public func setAnswer(
    sessions     : Map.Map<Types.SessionId, Types.SessionInternal>,
    userSessions : Map.Map<Types.UserId, Types.SessionId>,
    caller       : Types.UserId,
    sdp          : Text,
  ) : Types.SignallingResult {
    switch (resolveActiveSession(sessions, userSessions, caller)) {
      case (#ok(s)) {
        s.answer := ?sdp;
        #ok;
      };
      case (#sessionNotFound) { #sessionNotFound };
      case (#notParticipant)  { #notParticipant  };
      case (#sessionEnded)    { #sessionEnded    };
      case (#videoNotEnabled) { #videoNotEnabled };
    };
  };

  /// Append an ICE candidate for the calling user (additive; cleared on session end).
  public func addIceCandidate(
    sessions     : Map.Map<Types.SessionId, Types.SessionInternal>,
    userSessions : Map.Map<Types.UserId, Types.SessionId>,
    caller       : Types.UserId,
    candidate    : Text,
  ) : Types.SignallingResult {
    switch (resolveActiveSession(sessions, userSessions, caller)) {
      case (#ok(s)) {
        if (Principal.equal(s.userA, caller)) {
          s.userAIceCandidates := s.userAIceCandidates.concat([candidate]);
        } else {
          s.userBIceCandidates := s.userBIceCandidates.concat([candidate]);
        };
        #ok;
      };
      case (#sessionNotFound) { #sessionNotFound };
      case (#notParticipant)  { #notParticipant  };
      case (#sessionEnded)    { #sessionEnded    };
      case (#videoNotEnabled) { #videoNotEnabled };
    };
  };

  /// Return the signalling state that the PEER set (offer/answer/ICE from the other side).
  public func getSignallingState(
    sessions     : Map.Map<Types.SessionId, Types.SessionInternal>,
    userSessions : Map.Map<Types.UserId, Types.SessionId>,
    caller       : Types.UserId,
  ) : Types.GetSignallingResult {
    switch (resolveActiveSession(sessions, userSessions, caller)) {
      case (#ok(s)) {
        // Caller gets the peer's data
        let isUserA = Principal.equal(s.userA, caller);
        let state : Types.SignallingState = if (isUserA) {
          // Caller is userA → peer is userB → return offer=null (userA sets offer),
          // answer = what userB set, iceCandidates = userB's candidates
          {
            offer         = null;       // userA sets the offer, not the peer
            answer        = s.answer;
            iceCandidates = s.userBIceCandidates;
          }
        } else {
          // Caller is userB → peer is userA → return offer, no answer from peer, ICE from userA
          {
            offer         = s.offer;
            answer        = null;       // userB sets the answer, not the peer
            iceCandidates = s.userAIceCandidates;
          }
        };
        #ok(state);
      };
      case (#sessionNotFound) { #sessionNotFound };
      case (#notParticipant)  { #notParticipant  };
      case (#sessionEnded)    { #sessionEnded    };
      case (#videoNotEnabled) { #videoNotEnabled };
    };
  };

  // ── Moderation ────────────────────────────────────────────────────────────

  /// Submit a report for a specific message.
  public func reportMessage(
    sessions     : Map.Map<Types.SessionId, Types.SessionInternal>,
    _userSessions : Map.Map<Types.UserId, Types.SessionId>,
    reports      : List.List<Types.Report>,
    caller       : Types.UserId,
    sessionId    : Types.SessionId,
    messageId    : Types.MessageId,
    reason       : Text,
  ) : Types.ReportResult {
    switch (sessions.get(sessionId)) {
      case null { #sessionNotFound };
      case (?s) {
        let isParticipant = Principal.equal(s.userA, caller) or Principal.equal(s.userB, caller);
        if (not isParticipant) { return #notParticipant };
        // Verify the message exists in this session
        let msgExists = s.messages.any(func(m : Types.Message) : Bool {
          m.id == messageId
        });
        if (not msgExists) { return #messageNotFound };
        reports.add({
          sessionId      = sessionId;
          reporterUserId = caller;
          messageId      = messageId;
          reason         = reason;
          timestamp      = Time.now();
        });
        #ok;
      };
    };
  };

  /// Retrieve the full moderation queue (admin-only enforcement in mixin).
  public func getReports(
    reports : List.List<Types.Report>,
  ) : [Types.Report] {
    reports.toArray();
  };

  // ── Blocklist ─────────────────────────────────────────────────────────────

  /// Add a term to the blocklist.
  public func addBlockedTerm(
    blocklist : List.List<Text>,
    term      : Text,
  ) : () {
    let normalized = term.toLower();
    let already = blocklist.any(func(t : Text) : Bool { t == normalized });
    if (not already) {
      blocklist.add(normalized);
    };
  };

  /// Remove a term from the blocklist.
  public func removeBlockedTerm(
    blocklist : List.List<Text>,
    term      : Text,
  ) : () {
    let normalized = term.toLower();
    let filtered = blocklist.filter(func(t : Text) : Bool { t != normalized });
    blocklist.clear();
    filtered.forEach(func(t : Text) { blocklist.add(t) });
  };

  /// Return all blocked terms.
  public func getBlocklist(
    blocklist : List.List<Text>,
  ) : [Text] {
    blocklist.toArray();
  };

  // ── Stats ─────────────────────────────────────────────────────────────────

  /// Count users who are either waiting or in an active session.
  public func activeUserCount(
    waitingQueue : Queue.Queue<Types.WaitingUser>,
    sessions     : Map.Map<Types.SessionId, Types.SessionInternal>,
  ) : Nat {
    let waitingCount = waitingQueue.size();
    // Count unique users in active sessions (each session has 2 users)
    let activeSessions = sessions.foldLeft(
      0,
      func(acc, _sid, s) {
        if (s.status == #active) { acc + 2 } else { acc };
      },
    );
    waitingCount + activeSessions;
  };
};
