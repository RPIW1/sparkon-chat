import Types     "types/matchmaking-chat-moderation";
import MCMMixin  "mixins/matchmaking-chat-moderation-api";
import List      "mo:core/List";
import Queue     "mo:core/Queue";
import Map       "mo:core/Map";



actor {
  // ── Matchmaking / session state ──────────────────────────────────────────
  let waitingQueue : Queue.Queue<Types.WaitingUser>                        = Queue.empty();
  let sessions     : Map.Map<Types.SessionId, Types.SessionInternal>       = Map.empty();
  let userSessions : Map.Map<Types.UserId, Types.SessionId>                = Map.empty();

  // ── Moderation state ─────────────────────────────────────────────────────
  let reports   : List.List<Types.Report> = List.empty();
  let blocklist : List.List<Text>         = List.empty();

  // ── Mixin composition ────────────────────────────────────────────────────
  include MCMMixin(
    waitingQueue,
    sessions,
    userSessions,
    reports,
    blocklist,
  );
};
