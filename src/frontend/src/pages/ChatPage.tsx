import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Textarea } from "@/components/ui/textarea";
import { useChatSession } from "@/hooks/useChatSession";
import { useVideoSession } from "@/hooks/useVideoSession";
import type { Message } from "@/types/chat";
import { useNavigate } from "@tanstack/react-router";
import {
  Camera,
  CameraOff,
  ChevronDown,
  ChevronUp,
  Flag,
  Mic,
  MicOff,
  Send,
  Shield,
  SkipForward,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const REPORT_REASONS = [
  "Harassment",
  "Explicit content",
  "Hate speech",
  "Spam or bot",
  "Other",
];

const MAX_CHARS = 500;

function formatTimestamp(ts: number): string {
  return new Date(ts).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function useSessionTimer(matchedAt: number | null): string {
  const [elapsed, setElapsed] = useState("0:00");
  useEffect(() => {
    if (!matchedAt) {
      setElapsed("0:00");
      return;
    }
    const tick = () => {
      const secs = Math.floor((Date.now() - matchedAt) / 1000);
      setElapsed(
        `${Math.floor(secs / 60)}:${(secs % 60).toString().padStart(2, "0")}`,
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [matchedAt]);
  return elapsed;
}

function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return isMobile;
}

function VideoTile({
  stream,
  muted = false,
  label,
  placeholder,
  "data-ocid": dataOcid,
}: {
  stream: MediaStream | null;
  muted?: boolean;
  label: string;
  placeholder?: React.ReactNode;
  "data-ocid"?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.srcObject = stream ?? null;
  }, [stream]);

  return (
    <div
      className="relative rounded-xl overflow-hidden bg-muted aspect-video flex items-center justify-center"
      style={{ boxShadow: "var(--shadow-sm)" }}
      data-ocid={dataOcid}
    >
      {stream && !placeholder ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={muted}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 w-full h-full">
          {placeholder ?? (
            <CameraOff className="w-8 h-8 text-muted-foreground/40" />
          )}
        </div>
      )}
      <span className="absolute bottom-2 left-2.5 text-[10px] font-semibold text-foreground/80 bg-background/70 backdrop-blur-sm px-2 py-0.5 rounded-full">
        {label}
      </span>
    </div>
  );
}

const VIDEO_STATUS_STYLES: Record<string, string> = {
  connecting: "bg-primary/10 text-primary border-primary/20",
  connected: "bg-accent/10 text-accent-foreground border-accent/30",
  failed: "bg-destructive/10 text-destructive border-destructive/20",
  idle: "bg-muted text-muted-foreground",
};

const VIDEO_STATUS_LABELS: Record<string, string> = {
  connecting: "Connecting…",
  connected: "Live",
  failed: "Video failed",
  idle: "",
};

// ─── ConfirmDialog — modal on desktop, drawer on mobile ───────────────────────
function ConfirmSheet({
  open,
  onOpenChange,
  title,
  icon,
  description,
  confirmLabel,
  confirmVariant = "default",
  onConfirm,
  cancelLabel = "Cancel",
  dataOcid,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  icon: React.ReactNode;
  description: string;
  confirmLabel: string;
  confirmVariant?: "default" | "destructive";
  onConfirm: () => void;
  cancelLabel?: string;
  dataOcid: string;
}) {
  const isMobile = useIsMobile();
  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent data-ocid={dataOcid}>
          <DrawerHeader className="text-left">
            <DrawerTitle className="flex items-center gap-2">
              {icon}
              {title}
            </DrawerTitle>
          </DrawerHeader>
          <p className="text-sm text-muted-foreground px-4 pb-4">
            {description}
          </p>
          <DrawerFooter className="flex-col gap-2 pt-0">
            <Button
              variant={confirmVariant}
              onClick={onConfirm}
              className="w-full touch-target"
              data-ocid={`${dataOcid}_confirm`}
            >
              {confirmLabel}
            </Button>
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="w-full touch-target"
              data-ocid={`${dataOcid}_cancel`}
            >
              {cancelLabel}
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-ocid={dataOcid}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {icon}
            {title}
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">{description}</p>
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-ocid={`${dataOcid}_cancel`}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={confirmVariant}
            onClick={onConfirm}
            data-ocid={`${dataOcid}_confirm`}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Report Sheet — bottom drawer on mobile, dialog on desktop ───────────────
function ReportSheet({
  open,
  onOpenChange,
  reportReason,
  setReportReason,
  onSubmit,
  isReporting,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  reportReason: string;
  setReportReason: (r: string) => void;
  onSubmit: () => void;
  isReporting: boolean;
}) {
  const isMobile = useIsMobile();
  const reasons = (
    <div className="flex flex-col gap-2">
      {REPORT_REASONS.map((reason) => (
        <button
          type="button"
          key={reason}
          onClick={() => setReportReason(reason)}
          className={[
            "text-left px-4 py-3 rounded-xl border text-sm font-medium transition-smooth touch-target",
            reportReason === reason
              ? "bg-destructive/10 border-destructive/30 text-destructive"
              : "bg-muted/40 border-border text-foreground hover:border-destructive/30 hover:bg-muted",
          ].join(" ")}
          data-ocid={`chat.report_reason.${reason.toLowerCase().replace(/ /g, "_")}`}
        >
          {reason}
        </button>
      ))}
    </div>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent data-ocid="chat.report_dialog">
          <DrawerHeader className="text-left">
            <DrawerTitle className="flex items-center gap-2">
              <Flag className="w-4 h-4 text-destructive" />
              Report Message
            </DrawerTitle>
          </DrawerHeader>
          <div className="px-4 pb-2">{reasons}</div>
          <DrawerFooter className="flex-col gap-2 pt-2">
            <Button
              variant="destructive"
              onClick={onSubmit}
              disabled={isReporting}
              className="w-full touch-target"
              data-ocid="chat.report_confirm_button"
            >
              {isReporting ? "Reporting…" : "Submit Report"}
            </Button>
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="w-full touch-target"
              data-ocid="chat.report_cancel_button"
            >
              Cancel
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-ocid="chat.report_dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Flag className="w-4 h-4 text-destructive" />
            Report Message
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Select a reason for reporting this message.
        </p>
        <div className="mt-1">{reasons}</div>
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-ocid="chat.report_cancel_button"
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={onSubmit}
            disabled={isReporting}
            data-ocid="chat.report_confirm_button"
          >
            {isReporting ? "Reporting…" : "Submit Report"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main ChatPage ─────────────────────────────────────────────────────────────
export function ChatPage() {
  const navigate = useNavigate();
  const {
    state,
    startChat,
    sendMessage,
    notifyTyping,
    skip,
    disconnect,
    reportMessage,
  } = useChatSession();

  const [draft, setDraft] = useState("");
  const [reportingId, setReportingId] = useState<number | null>(null);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [isReporting, setIsReporting] = useState(false);
  const [confirmSkip, setConfirmSkip] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [safetyExpanded, setSafetyExpanded] = useState(true);
  const [safetyDismissed, setSafetyDismissed] = useState(false);
  const [firstMatchSeen, setFirstMatchSeen] = useState(false);
  const [sparkVisible, setSparkVisible] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const disconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sessionTimer = useSessionTimer(state.matchedAt);

  const sessionIdStr =
    state.sessionId !== null ? String(state.sessionId) : null;
  const isInitiatorRef = useRef(false);
  useEffect(() => {
    if (state.sessionId !== null)
      isInitiatorRef.current = state.sessionId % 2 === 0;
  }, [state.sessionId]);

  const video = useVideoSession({
    enabled: state.videoEnabled && state.status === "matched",
    isInitiator: isInitiatorRef.current,
    sessionId: sessionIdStr,
  });

  const videoCleanupRef = useRef(video.cleanup);
  videoCleanupRef.current = video.cleanup;

  // Auto-scroll on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  });

  // Start chat on mount if idle
  const startChatRef = useRef(startChat);
  startChatRef.current = startChat;
  useEffect(() => {
    if (state.status === "idle") startChatRef.current([]);
  }, [state.status]);

  // Spark animation on first match
  useEffect(() => {
    if (state.status === "matched" && !firstMatchSeen) {
      setFirstMatchSeen(true);
      setSparkVisible(true);
      setTimeout(() => setSparkVisible(false), 800);
    }
  }, [state.status, firstMatchSeen]);

  // Auto-navigate to lobby 3s after partner disconnects
  useEffect(() => {
    if (state.status === "disconnected") {
      disconnectTimerRef.current = setTimeout(
        () => navigate({ to: "/" }),
        3000,
      );
    }
    return () => {
      if (disconnectTimerRef.current) {
        clearTimeout(disconnectTimerRef.current);
        disconnectTimerRef.current = null;
      }
    };
  }, [state.status, navigate]);

  const handleSend = async () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    await sendMessage(text);
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSkipConfirm = async () => {
    setConfirmSkip(false);
    videoCleanupRef.current();
    await skip(state.tags, state.videoEnabled);
  };

  const handleEndConfirm = async () => {
    setConfirmEnd(false);
    videoCleanupRef.current();
    await disconnect();
    navigate({ to: "/" });
  };

  const submitReport = async () => {
    if (reportingId === null) return;
    setIsReporting(true);
    await reportMessage(reportingId, reportReason);
    setIsReporting(false);
    setReportingId(null);
    setReportReason(REPORT_REASONS[0]);
  };

  const statusLabel = {
    idle: "Initialising…",
    queuing: "Finding a Spark…",
    matched: "Connected",
    disconnected: "Partner left",
    error: "Connection error",
  }[state.status];

  const statusColor = {
    idle: "bg-muted text-muted-foreground border-border",
    queuing: "bg-primary/10 text-primary border-primary/20",
    matched: "bg-accent/10 text-accent-foreground border-accent/30",
    disconnected: "bg-destructive/10 text-destructive border-destructive/20",
    error: "bg-destructive/10 text-destructive border-destructive/20",
  }[state.status];

  const charsLeft = MAX_CHARS - draft.length;
  const isOverLimit = charsLeft < 0;
  const showCharWarning = charsLeft <= 80;

  const showSafetyBanner =
    firstMatchSeen &&
    !safetyDismissed &&
    (state.status === "matched" || state.status === "queuing");

  const showVideo =
    state.videoEnabled && state.status === "matched" && !video.permissionDenied;

  return (
    <>
      {/* Chat page takes full viewport height, minus sticky nav */}
      <div
        className="flex flex-col bg-background overflow-hidden w-full"
        data-ocid="chat.page"
        style={{ height: "calc(100dvh - 3.5rem)" }}
      >
        {/* Spark burst */}
        <AnimatePresence>
          {sparkVisible && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 2.5] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center"
              aria-hidden="true"
            >
              <div className="w-24 h-24 rounded-full bg-primary/20 blur-xl" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Header ── */}
        <div
          className="bg-card border-b border-border px-3 sm:px-4 py-2 flex items-center justify-between gap-2 shrink-0"
          style={{ boxShadow: "var(--shadow-subtle)" }}
          data-ocid="chat.header"
        >
          {/* Left: status */}
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <Zap className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm text-foreground truncate leading-tight">
                {state.status === "matched" ? "Stranger" : "Sparkon"}
              </p>
              <div className="flex items-center gap-1.5 flex-wrap">
                <Badge
                  variant="outline"
                  className={`text-[10px] px-1.5 py-0 h-4 ${statusColor} font-medium border`}
                  data-ocid="chat.status_badge"
                >
                  {state.status === "queuing" && (
                    <span className="w-1.5 h-1.5 bg-primary rounded-full pulse-spark mr-1 inline-block" />
                  )}
                  {state.status === "matched" && (
                    <span className="w-1.5 h-1.5 bg-accent rounded-full pulse-spark mr-1 inline-block" />
                  )}
                  {statusLabel}
                </Badge>
                {state.status === "matched" && (
                  <span
                    className="text-[10px] text-muted-foreground font-mono tabular-nums"
                    data-ocid="chat.session_timer"
                  >
                    {sessionTimer}
                  </span>
                )}
                {showVideo && video.connectionStatus !== "idle" && (
                  <Badge
                    variant="outline"
                    className={`text-[10px] px-1.5 py-0 h-4 font-medium border hidden sm:inline-flex ${VIDEO_STATUS_STYLES[video.connectionStatus]}`}
                    data-ocid="chat.video_status_badge"
                  >
                    {VIDEO_STATUS_LABELS[video.connectionStatus]}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Right: controls */}
          <div className="flex items-center gap-1 shrink-0">
            {/* Video A/V controls — icon-only on all sizes */}
            {showVideo && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={video.toggleCamera}
                  aria-label={
                    video.isCameraOff ? "Turn on camera" : "Turn off camera"
                  }
                  className="w-9 h-9 touch-target text-muted-foreground hover:text-foreground"
                  data-ocid="chat.toggle_camera_button"
                >
                  {video.isCameraOff ? (
                    <CameraOff className="w-4 h-4" />
                  ) : (
                    <Camera className="w-4 h-4" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={video.toggleMute}
                  aria-label={video.isMuted ? "Unmute mic" : "Mute mic"}
                  className="w-9 h-9 touch-target text-muted-foreground hover:text-foreground"
                  data-ocid="chat.toggle_mic_button"
                >
                  {video.isMuted ? (
                    <MicOff className="w-4 h-4" />
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                </Button>
              </>
            )}

            {state.status === "matched" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmSkip(true)}
                className="gap-1 text-xs h-9 px-2.5 sm:px-3 touch-target"
                data-ocid="chat.skip_button"
                aria-label="Skip to next stranger"
              >
                <SkipForward className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Skip</span>
              </Button>
            )}

            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                state.status === "matched"
                  ? setConfirmEnd(true)
                  : navigate({ to: "/" })
              }
              className="gap-1 text-xs h-9 px-2.5 sm:px-3 touch-target text-destructive hover:text-destructive hover:bg-destructive/10"
              data-ocid="chat.disconnect_button"
              aria-label="End chat"
            >
              <X className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">End</span>
            </Button>
          </div>
        </div>

        {/* ── Safety banner ── */}
        <AnimatePresence>
          {showSafetyBanner && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden shrink-0"
              data-ocid="chat.safety_banner"
            >
              <div className="bg-accent/10 border-b border-accent/20 px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <Shield
                    className="w-3.5 h-3.5 text-accent-foreground shrink-0"
                    aria-hidden="true"
                  />
                  <AnimatePresence initial={false}>
                    {safetyExpanded ? (
                      <motion.p
                        key="expanded"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="text-xs font-medium text-accent-foreground"
                      >
                        Stay safe: Never share your real name, phone number, or
                        location.
                      </motion.p>
                    ) : (
                      <motion.p
                        key="collapsed"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="text-xs font-medium text-accent-foreground/70"
                      >
                        Safety tips
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {/* Collapse toggle — mobile only */}
                  <button
                    type="button"
                    onClick={() => setSafetyExpanded((v) => !v)}
                    aria-label={
                      safetyExpanded
                        ? "Collapse safety tips"
                        : "Expand safety tips"
                    }
                    className="sm:hidden text-accent-foreground/60 hover:text-accent-foreground touch-target flex items-center justify-center w-7 h-7"
                    data-ocid="chat.safety_toggle"
                  >
                    {safetyExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSafetyDismissed(true)}
                    aria-label="Dismiss safety tip"
                    className="text-accent-foreground/60 hover:text-accent-foreground transition-smooth touch-target flex items-center justify-center w-7 h-7"
                    data-ocid="chat.safety_banner_close"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Camera permission denied ── */}
        {state.videoEnabled && video.permissionDenied && (
          <div
            className="bg-muted/40 border-b border-border px-3 py-2 flex items-center gap-2 shrink-0"
            data-ocid="chat.camera_denied_notice"
          >
            <CameraOff
              className="w-4 h-4 text-muted-foreground shrink-0"
              aria-hidden="true"
            />
            <p className="text-xs text-muted-foreground">
              {video.permissionError ?? "Camera unavailable — text chat only"}
            </p>
          </div>
        )}

        {/* ── Tags bar ── */}
        {state.tags.length > 0 && (
          <div
            className="bg-muted/20 border-b border-border px-3 sm:px-4 py-1.5 flex items-center gap-2 shrink-0 overflow-x-auto"
            data-ocid="chat.tags_bar"
          >
            <span className="text-xs text-muted-foreground font-medium whitespace-nowrap shrink-0">
              Interests:
            </span>
            {state.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs shrink-0">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* ── Video section ── */}
        <AnimatePresence>
          {showVideo && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden shrink-0"
              data-ocid="chat.video_section"
            >
              <div className="bg-muted/20 border-b border-border p-2 sm:p-3">
                {/* Mobile: stacked | Landscape mobile / tablet+: side-by-side */}
                <div className="video-grid">
                  <VideoTile
                    stream={video.localStream}
                    muted
                    label="You"
                    placeholder={
                      video.isCameraOff ? (
                        <div className="flex flex-col items-center gap-1">
                          <CameraOff className="w-5 h-5 text-muted-foreground/40" />
                          <span className="text-[9px] text-muted-foreground">
                            Camera off
                          </span>
                        </div>
                      ) : undefined
                    }
                    data-ocid="chat.local_video_tile"
                  />
                  <VideoTile
                    stream={video.remoteStream}
                    label="Stranger"
                    placeholder={
                      video.connectionStatus === "connecting" ? (
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                          <span className="text-[9px] text-muted-foreground">
                            Connecting…
                          </span>
                        </div>
                      ) : video.connectionStatus === "failed" ? (
                        <div className="flex flex-col items-center gap-1">
                          <CameraOff className="w-5 h-5 text-destructive/50" />
                          <span className="text-[9px] text-destructive/70">
                            Video failed
                          </span>
                        </div>
                      ) : undefined
                    }
                    data-ocid="chat.remote_video_tile"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Messages area ── */}
        <div
          className="flex-1 overflow-y-auto px-3 sm:px-4 lg:px-6 py-3 sm:py-4 min-h-0"
          data-ocid="chat.messages_list"
          style={{ WebkitOverflowScrolling: "touch" } as React.CSSProperties}
        >
          {/* Inner max-width centering for large screens */}
          <div className="max-w-2xl mx-auto space-y-2 sm:space-y-3">
            {/* Queuing/idle state */}
            {(state.status === "queuing" || state.status === "idle") && (
              <div
                className="flex flex-col items-center justify-center min-h-[40vh] gap-4"
                data-ocid="chat.queuing_state"
              >
                <div className="relative">
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                    <Zap className="w-7 h-7 text-primary" />
                  </div>
                  <div className="absolute inset-0 rounded-full border-2 border-primary/20 animate-ping" />
                </div>
                <div className="text-center">
                  <p className="font-display text-lg font-semibold text-foreground">
                    Finding your spark…
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Connecting you with someone interesting.
                  </p>
                </div>
              </div>
            )}

            {/* Disconnected empty state */}
            {state.status === "disconnected" && state.messages.length === 0 && (
              <div
                className="flex flex-col items-center justify-center min-h-[40vh] gap-4"
                data-ocid="chat.error_state"
              >
                <Shield className="w-10 h-10 text-muted-foreground/50" />
                <p className="text-muted-foreground text-sm text-center">
                  Your partner has left. Returning to lobby…
                </p>
              </div>
            )}

            {/* Error state */}
            {(state.status === "error" ||
              state.status === "connectionError") && (
              <div
                className="flex flex-col items-center justify-center min-h-[40vh] gap-4"
                data-ocid="chat.error_state"
              >
                <Shield className="w-10 h-10 text-muted-foreground/50" />
                <div className="text-center">
                  <p className="text-foreground font-medium text-sm">
                    {state.status === "connectionError"
                      ? "Connection lost"
                      : "Something went wrong."}
                  </p>
                  <p className="text-muted-foreground text-sm mt-1">
                    {state.errorMessage ?? "Try starting a new chat."}
                  </p>
                </div>
                <Button
                  onClick={() => navigate({ to: "/" })}
                  data-ocid="chat.back_to_lobby_button"
                  className="gap-2"
                >
                  <Zap className="w-4 h-4 fill-current" />
                  Back to Lobby
                </Button>
              </div>
            )}

            {/* Messages */}
            <AnimatePresence initial={false}>
              {state.messages.map((msg: Message, i) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className={`flex flex-col gap-0.5 ${
                    msg.role === "self"
                      ? "items-end"
                      : msg.role === "system"
                        ? "items-center"
                        : "items-start"
                  }`}
                  data-ocid={`chat.message.${i + 1}`}
                >
                  {msg.role !== "system" && (
                    <span className="text-[10px] text-muted-foreground px-1">
                      {msg.role === "self" ? "You" : "Stranger"}
                    </span>
                  )}
                  <div
                    className={[
                      "relative text-sm leading-relaxed",
                      msg.role === "system"
                        ? "bg-muted text-muted-foreground text-xs italic text-center px-3 py-1.5 rounded-full"
                        : msg.role === "self"
                          ? "bg-primary text-primary-foreground rounded-2xl rounded-br-sm px-3.5 py-2.5 max-w-[80%] sm:max-w-[70%] md:max-w-[65%]"
                          : "bg-card border border-border text-foreground rounded-2xl rounded-bl-sm px-3.5 py-2.5 max-w-[80%] sm:max-w-[70%] md:max-w-[65%] group",
                    ].join(" ")}
                    style={
                      msg.role !== "system"
                        ? { boxShadow: "var(--shadow-subtle)" }
                        : undefined
                    }
                  >
                    {msg.filtered ? (
                      <span className="italic opacity-60">
                        [message removed]
                      </span>
                    ) : (
                      msg.text
                    )}

                    {/* Report button — inline after message on mobile, absolute on desktop */}
                    {msg.role === "partner" && !msg.filtered && (
                      <button
                        type="button"
                        onClick={() => setReportingId(msg.id)}
                        aria-label="Report message"
                        className="sm:absolute sm:-right-8 sm:top-1/2 sm:-translate-y-1/2 inline-flex ml-2 sm:ml-0 opacity-40 sm:opacity-0 sm:group-hover:opacity-60 hover:!opacity-100 focus-visible:opacity-100 transition-smooth text-muted-foreground hover:text-destructive touch-target items-center justify-center align-middle"
                        data-ocid={`chat.report_button.${i + 1}`}
                      >
                        <Flag className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </button>
                    )}
                  </div>
                  {msg.role !== "system" && (
                    <span className="text-[9px] text-muted-foreground/60 px-1 tabular-nums">
                      {formatTimestamp(msg.timestamp)}
                    </span>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing indicator */}
            {state.isPartnerTyping && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-start gap-0.5"
                data-ocid="chat.typing_indicator"
              >
                <span className="text-[10px] text-muted-foreground px-1">
                  Stranger
                </span>
                <div
                  className="bg-card border border-border rounded-2xl rounded-bl-sm px-4 py-2.5 flex items-center gap-1"
                  style={{ boxShadow: "var(--shadow-subtle)" }}
                >
                  {[0, 1, 2].map((idx) => (
                    <span
                      key={idx}
                      className="w-1.5 h-1.5 rounded-full bg-secondary/70 animate-bounce"
                      style={{ animationDelay: `${idx * 0.16}s` }}
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {/* Disconnected inline notice */}
            {state.status === "disconnected" && state.messages.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-center"
                data-ocid="chat.disconnected_notice"
              >
                <span className="text-xs text-muted-foreground bg-muted rounded-full px-3 py-1">
                  Partner left · Returning to lobby…
                </span>
              </motion.div>
            )}

            <div ref={bottomRef} className="h-1" aria-hidden="true" />
          </div>
        </div>

        {/* ── Input area ── */}
        <div
          className="bg-card border-t border-border px-3 sm:px-4 pt-2.5 shrink-0"
          style={{
            paddingBottom: "max(0.625rem, env(safe-area-inset-bottom))",
          }}
          data-ocid="chat.input_area"
        >
          <div className="max-w-2xl mx-auto">
            {state.status === "disconnected" ||
            state.status === "error" ||
            state.status === "connectionError" ? (
              <div className="flex gap-2 pb-1">
                <Button
                  className="flex-1 gap-2 touch-target"
                  onClick={() => startChat(state.tags).then(() => {})}
                  data-ocid="chat.new_chat_button"
                >
                  <Zap className="w-4 h-4 fill-current shrink-0" />
                  <span className="truncate">Find Another Spark</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate({ to: "/" })}
                  className="touch-target shrink-0"
                  data-ocid="chat.go_home_button"
                >
                  Home
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                <div className="flex gap-2 items-end">
                  <Textarea
                    ref={textareaRef}
                    value={draft}
                    onChange={(e) => {
                      if (e.target.value.length <= MAX_CHARS + 1)
                        setDraft(e.target.value);
                      notifyTyping();
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder={
                      state.status === "matched"
                        ? "Type a message…"
                        : "Waiting for a match…"
                    }
                    disabled={state.status !== "matched"}
                    rows={1}
                    className="flex-1 resize-none min-h-[42px] max-h-[120px] bg-background text-sm"
                    data-ocid="chat.message_input"
                  />
                  <Button
                    size="icon"
                    onClick={handleSend}
                    disabled={
                      !draft.trim() || state.status !== "matched" || isOverLimit
                    }
                    className="w-10 h-10 shrink-0 touch-target"
                    aria-label="Send message"
                    data-ocid="chat.send_button"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
                {showCharWarning && (
                  <p
                    className={`text-xs text-right tabular-nums ${isOverLimit ? "text-destructive font-medium" : "text-muted-foreground"}`}
                    data-ocid="chat.char_counter"
                  >
                    {charsLeft} / {MAX_CHARS}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Confirm Skip ── */}
      <ConfirmSheet
        open={confirmSkip}
        onOpenChange={setConfirmSkip}
        title="Skip to next stranger?"
        icon={<SkipForward className="w-4 h-4 text-primary" />}
        description="You'll be disconnected and placed back in the queue."
        confirmLabel="Skip"
        cancelLabel="Stay"
        onConfirm={handleSkipConfirm}
        dataOcid="chat.skip_dialog"
      />

      {/* ── Confirm End ── */}
      <ConfirmSheet
        open={confirmEnd}
        onOpenChange={setConfirmEnd}
        title="End this chat?"
        icon={<X className="w-4 h-4 text-destructive" />}
        description="The conversation will be cleared and you'll return to the lobby."
        confirmLabel="End Chat"
        confirmVariant="destructive"
        cancelLabel="Keep chatting"
        onConfirm={handleEndConfirm}
        dataOcid="chat.end_dialog"
      />

      {/* ── Report ── */}
      <ReportSheet
        open={reportingId !== null}
        onOpenChange={(o) => !o && setReportingId(null)}
        reportReason={reportReason}
        setReportReason={setReportReason}
        onSubmit={submitReport}
        isReporting={isReporting}
      />
    </>
  );
}
