import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useBackend } from "@/hooks/useBackend";
import { useChatSession } from "@/hooks/useChatSession";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Camera,
  Film,
  Gamepad2,
  Globe,
  Loader2,
  MapPin,
  Music,
  Palette,
  Shield,
  Shuffle,
  Smile,
  Users,
  Utensils,
  Video,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

// ─── Interest Tags ─────────────────────────────────────────────────────────
const PRESET_INTERESTS = [
  { label: "Music", icon: Music },
  { label: "Gaming", icon: Gamepad2 },
  { label: "Art", icon: Palette },
  { label: "Tech", icon: Globe },
  { label: "Movies", icon: Film },
  { label: "Books", icon: BookOpen },
  { label: "Sports", icon: Users },
  { label: "Travel", icon: MapPin },
  { label: "Food", icon: Utensils },
  { label: "Memes", icon: Smile },
] as const;

const MAX_TAGS = 5;

const FEATURE_CARDS = [
  {
    icon: Shield,
    title: "Moderated by Design",
    desc: "Every message passes through content filtering. Report bad actors in one tap.",
    colorClass: "text-secondary",
    bgClass: "bg-secondary/10",
    borderClass: "border-secondary/20",
  },
  {
    icon: Zap,
    title: "Instant Connections",
    desc: "Match in seconds based on shared interests. No waiting, no swiping — just real conversations.",
    colorClass: "text-primary",
    bgClass: "bg-primary/10",
    borderClass: "border-primary/20",
  },
  {
    icon: Users,
    title: "Truly Anonymous",
    desc: "No sign-up, no email, no trace. Just honest conversations that disappear when you leave.",
    colorClass: "text-accent-foreground",
    bgClass: "bg-accent/15",
    borderClass: "border-accent/20",
  },
] as const;

// ─── LobbyPage ─────────────────────────────────────────────────────────────
export function LobbyPage() {
  const navigate = useNavigate();
  const { startChat, disconnect, state } = useChatSession();
  const backend = useBackend();

  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [videoEnabled, setVideoEnabled] = useState(false);
  const [onlineCount, setOnlineCount] = useState<number | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ─── Poll active user count every 5s ──────────────────────────────────
  const fetchCount = useCallback(async () => {
    if (!backend.ready) return;
    try {
      const count = await backend.activeUserCount();
      setOnlineCount(count);
    } catch {
      /* swallow */
    }
  }, [backend]);

  useEffect(() => {
    fetchCount();
    pollRef.current = setInterval(fetchCount, 5000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [fetchCount]);

  // ─── Auto-navigate when matched ───────────────────────────────────────
  useEffect(() => {
    if (state.status === "matched") {
      navigate({ to: "/chat" });
    }
  }, [state.status, navigate]);

  // ─── Tag toggling (max 5) ─────────────────────────────────────────────
  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => {
      if (prev.includes(tag)) return prev.filter((t) => t !== tag);
      if (prev.length >= MAX_TAGS) return prev;
      return [...prev, tag];
    });
  };

  const handleStart = async () => {
    await startChat(selectedTags, videoEnabled);
  };

  const handleCancel = async () => {
    await disconnect();
  };

  const isQueuing = state.status === "queuing";
  const isError = state.status === "error";

  return (
    <div
      className="flex-1 flex flex-col overflow-x-hidden"
      data-ocid="lobby.page"
    >
      {/* ── Hero ── */}
      <section
        className="relative overflow-hidden flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-10 sm:py-16 lg:py-20"
        style={{
          background:
            "linear-gradient(150deg, oklch(var(--background)) 0%, oklch(var(--primary) / 0.04) 40%, oklch(var(--secondary) / 0.05) 100%)",
        }}
        data-ocid="lobby.hero_section"
      >
        {/* Decorative blobs — strictly contained, pointer-events off */}
        <div
          className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 sm:w-[28rem] sm:h-[28rem] rounded-full opacity-40"
          style={{
            background:
              "radial-gradient(circle, oklch(var(--primary) / 0.12) 0%, transparent 70%)",
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-20 -right-20 w-64 h-64 sm:w-[24rem] sm:h-[24rem] rounded-full opacity-30"
          style={{
            background:
              "radial-gradient(circle, oklch(var(--secondary) / 0.12) 0%, transparent 70%)",
          }}
          aria-hidden="true"
        />

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-[540px] mx-auto"
        >
          {/* ── Status badge ── */}
          <div className="flex justify-center mb-5 sm:mb-6">
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/25 text-primary text-xs sm:text-sm font-semibold px-3.5 py-1.5 rounded-full">
              <span
                className="w-2 h-2 bg-primary rounded-full animate-pulse shrink-0"
                aria-hidden="true"
              />
              Anonymous. Instant. Safe.
            </div>
          </div>

          {/* ── Headline ── */}
          <h1 className="font-display text-hero text-foreground text-center mb-4 text-balance">
            Meet Someone New.{" "}
            <span className="text-primary relative inline-block">
              Right Now.
              <svg
                className="absolute -bottom-1 left-0 w-full h-[5px]"
                viewBox="0 0 200 5"
                fill="none"
                aria-hidden="true"
                preserveAspectRatio="none"
              >
                <path
                  d="M0 4 Q50 0.5 100 4 Q150 7.5 200 4"
                  stroke="oklch(var(--primary) / 0.5)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="text-body-lg text-muted-foreground text-center leading-relaxed mb-2 max-w-md mx-auto">
            Sparkon connects you with real strangers for genuine one-on-one
            conversations. No accounts, no emails — pick your interests and
            spark a connection.
          </p>

          {/* ── Live counter (hero position) ── */}
          <div className="flex justify-center mb-7">
            {onlineCount !== null ? (
              <p className="text-sm text-muted-foreground inline-flex items-center gap-1.5">
                <span
                  className="w-2 h-2 bg-accent rounded-full animate-pulse shrink-0"
                  aria-hidden="true"
                />
                <span className="font-semibold text-foreground">
                  {onlineCount.toLocaleString()}
                </span>{" "}
                people online right now
              </p>
            ) : (
              <span className="h-5 w-40 bg-muted/50 rounded animate-pulse inline-block" />
            )}
          </div>

          {/* ── Interest Selector ── */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.4 }}
            className="bg-card border border-border rounded-2xl p-4 sm:p-5 mb-3 shadow-sm"
            data-ocid="lobby.interests_panel"
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold text-foreground">
                Pick interests{" "}
                <span className="text-muted-foreground font-normal">
                  (up to {MAX_TAGS}, optional)
                </span>
              </p>
              {selectedTags.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedTags([])}
                  className="text-xs text-muted-foreground hover:text-foreground transition-smooth min-h-[2.75rem] px-2 flex items-center rounded-lg"
                  data-ocid="lobby.clear_tags_button"
                >
                  Clear all
                </button>
              )}
            </div>

            <div className="tag-grid" data-ocid="lobby.interests_list">
              {PRESET_INTERESTS.map(({ label, icon: Icon }) => {
                const active = selectedTags.includes(label);
                const maxed = selectedTags.length >= MAX_TAGS && !active;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => toggleTag(label)}
                    disabled={maxed}
                    aria-pressed={active}
                    className={[
                      "inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium border transition-smooth",
                      "min-h-[2.75rem] touch-target",
                      active
                        ? "bg-primary text-primary-foreground border-primary shadow-subtle scale-[1.03]"
                        : maxed
                          ? "bg-muted/30 text-muted-foreground/40 border-border cursor-not-allowed opacity-40"
                          : "bg-muted/40 text-muted-foreground border-border hover:border-primary/50 hover:text-foreground hover:bg-primary/5 active:scale-95",
                    ].join(" ")}
                    data-ocid={`lobby.interest_tag.${label.toLowerCase()}`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {label}
                    {active && (
                      <X
                        className="w-3 h-3 ml-0.5 opacity-70 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedTags.length > 0 && (
              <p className="mt-3 text-xs text-muted-foreground">
                {selectedTags.length}/{MAX_TAGS} selected — matched with people
                sharing these interests.
              </p>
            )}
          </motion.div>

          {/* ── Video Toggle ── */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.4 }}
            className="bg-card border border-border rounded-2xl px-4 py-3.5 sm:px-5 mb-3 shadow-sm"
            data-ocid="lobby.video_panel"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={[
                    "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                    videoEnabled
                      ? "bg-primary/15 text-primary"
                      : "bg-muted/60 text-muted-foreground",
                  ].join(" ")}
                >
                  <Video className="w-4.5 h-4.5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <label
                    htmlFor="video-toggle"
                    className="text-sm font-semibold text-foreground cursor-pointer leading-tight block"
                  >
                    Video chat{" "}
                    <span className="text-muted-foreground font-normal text-xs">
                      (optional)
                    </span>
                  </label>
                  <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                    <Camera className="w-3 h-3 shrink-0" aria-hidden="true" />
                    Camera requested after matching.
                  </p>
                </div>
              </div>
              <Switch
                id="video-toggle"
                checked={videoEnabled}
                onCheckedChange={setVideoEnabled}
                aria-label="Enable video chat"
                data-ocid="lobby.video_toggle"
                className="shrink-0"
              />
            </div>

            <AnimatePresence>
              {videoEnabled && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="mt-3 text-xs text-primary/80 bg-primary/8 border border-primary/20 rounded-lg px-3 py-2 leading-snug"
                >
                  🎥 Video is on — you'll be matched with others who also
                  enabled video.
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>

          {/* ── Safety Reminder ── */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.22, duration: 0.4 }}
            className="flex items-start gap-3 bg-secondary/8 border border-secondary/20 rounded-xl px-4 py-3 mb-5"
            data-ocid="lobby.safety_reminder"
            role="note"
            aria-label="Safety reminder"
          >
            <AlertTriangle
              className="w-4 h-4 text-secondary mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <p className="text-sm text-muted-foreground leading-snug">
              <span className="font-semibold text-foreground">
                Be respectful.
              </span>{" "}
              Don't share personal info — no real name, phone number, or
              location.
            </p>
          </motion.div>

          {/* ── Queuing State ── */}
          <AnimatePresence mode="wait">
            {isQueuing ? (
              <motion.div
                key="queuing"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25 }}
                className="flex flex-col items-center gap-4 bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm"
                data-ocid="lobby.queuing_state"
              >
                <div className="relative flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <Loader2
                      className="w-8 h-8 text-primary animate-spin"
                      aria-hidden="true"
                    />
                  </div>
                  <div
                    className="absolute inset-0 rounded-full border-2 border-primary/20 animate-ping"
                    aria-hidden="true"
                  />
                </div>

                <div className="text-center">
                  <p className="font-display font-semibold text-foreground text-base sm:text-lg">
                    Finding a stranger…
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {videoEnabled
                      ? "Matching with someone who also has video on"
                      : "Scanning for someone with your interests"}
                  </p>
                </div>

                {(videoEnabled || selectedTags.length > 0) && (
                  <div className="flex flex-wrap gap-1.5 justify-center">
                    {videoEnabled && (
                      <Badge
                        variant="secondary"
                        className="text-xs font-medium gap-1"
                      >
                        <Video className="w-3 h-3" aria-hidden="true" />
                        Video
                      </Badge>
                    )}
                    {selectedTags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="secondary"
                        className="text-xs font-medium"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}

                <Button
                  variant="outline"
                  size="default"
                  onClick={handleCancel}
                  className="w-full sm:w-auto gap-2 text-muted-foreground hover:text-destructive hover:border-destructive/40 transition-smooth"
                  data-ocid="lobby.cancel_queue_button"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                  Cancel
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key="start"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="flex flex-col items-center gap-3"
              >
                {isError && (
                  <p className="text-sm text-destructive bg-destructive/8 border border-destructive/20 rounded-xl px-4 py-2.5 w-full text-center">
                    Connection failed. Please try again.
                  </p>
                )}

                <Button
                  size="lg"
                  onClick={handleStart}
                  disabled={state.status === "matched"}
                  className="w-full sm:w-auto sm:min-w-[220px] gap-2.5 text-base font-semibold shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-smooth"
                  data-ocid="lobby.start_chat_button"
                >
                  {videoEnabled ? (
                    <Video className="w-5 h-5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Zap
                      className="w-5 h-5 fill-current shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  {videoEnabled ? "Start Video Chat" : "Start Chatting"}
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Button>

                <p className="text-xs text-muted-foreground text-center">
                  By starting, you agree to our{" "}
                  <a
                    href="/safety"
                    className="underline underline-offset-2 hover:text-foreground transition-smooth"
                  >
                    community guidelines
                  </a>
                  .
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* ── Stats strip ── */}
      <section
        className="bg-muted/30 border-y border-border py-8 sm:py-10 px-4 sm:px-6"
        data-ocid="lobby.stats_section"
      >
        <div className="max-w-3xl mx-auto grid grid-cols-3 gap-4 sm:gap-8">
          {[
            {
              icon: Users,
              label: "Online Now",
              value: onlineCount !== null ? onlineCount.toLocaleString() : "—",
            },
            { icon: Shield, label: "Safe & Moderated", value: "100%" },
            { icon: Shuffle, label: "Avg Match Time", value: "<5s" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex flex-col items-center text-center gap-2"
              data-ocid={`lobby.stat.${i + 1}`}
            >
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                <stat.icon
                  className="w-4 h-4 sm:w-5 sm:h-5 text-primary"
                  aria-hidden="true"
                />
              </div>
              <span className="font-display text-xl sm:text-2xl lg:text-3xl font-bold text-foreground tabular-nums">
                {stat.value}
              </span>
              <span className="text-xs sm:text-sm text-muted-foreground leading-snug">
                {stat.label}
              </span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Feature Cards ── */}
      <section
        className="bg-background py-12 sm:py-16 px-4 sm:px-6"
        data-ocid="lobby.features_section"
      >
        <div className="max-w-4xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-display text-section text-foreground text-center mb-8 sm:mb-10"
          >
            Why Sparkon?
          </motion.h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
            {FEATURE_CARDS.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`bg-card border ${feat.borderClass} rounded-2xl p-5 sm:p-6 flex flex-col gap-3 hover:shadow-md hover:-translate-y-0.5 transition-smooth`}
                data-ocid={`lobby.feature_card.${i + 1}`}
              >
                <div
                  className={`w-11 h-11 rounded-xl ${feat.bgClass} flex items-center justify-center`}
                >
                  <feat.icon
                    className={`w-5 h-5 ${feat.colorClass}`}
                    aria-hidden="true"
                  />
                </div>
                <h3 className="font-display font-semibold text-foreground text-base sm:text-lg leading-snug">
                  {feat.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feat.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Bottom CTA strip ── */}
      <section
        className="bg-muted/40 border-t border-border py-10 sm:py-12 px-4 sm:px-6"
        data-ocid="lobby.cta_section"
      >
        <div className="max-w-lg mx-auto text-center">
          <p className="font-display font-semibold text-foreground text-lg sm:text-xl mb-2">
            Ready to spark a conversation?
          </p>
          <p className="text-sm text-muted-foreground mb-5">
            Join thousands of people having real, anonymous conversations right
            now.
          </p>
          <Button
            size="lg"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="w-full sm:w-auto gap-2 font-semibold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-smooth"
            data-ocid="lobby.cta_scroll_top_button"
          >
            <Zap className="w-5 h-5 fill-current shrink-0" aria-hidden="true" />
            Start Chatting Now
          </Button>
        </div>
      </section>
    </div>
  );
}
