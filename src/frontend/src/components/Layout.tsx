import { Toaster } from "@/components/ui/sonner";
import { useBackend } from "@/hooks/useBackend";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { Heart, Shield, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { Navigation } from "./Navigation";

export function Layout() {
  const backend = useBackend();
  const [onlineCount, setOnlineCount] = useState<number | undefined>(undefined);
  const isChatPage = useRouterState({
    select: (s) => s.location.pathname === "/chat",
  });

  const { activeUserCount } = backend;
  useEffect(() => {
    if (!backend.ready) return;
    const fetchCount = () => {
      activeUserCount()
        .then(setOnlineCount)
        .catch(() => {});
    };
    fetchCount();
    const id = setInterval(fetchCount, 30_000);
    return () => clearInterval(id);
  }, [backend.ready, activeUserCount]);

  const year = new Date().getFullYear();
  const utmLink = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`;

  return (
    <div className="min-h-screen flex flex-col bg-background overflow-x-hidden">
      <Navigation onlineCount={onlineCount} />

      {/* Main content */}
      <main className="flex-1 flex flex-col w-full" data-ocid="layout.main">
        <Outlet />
      </main>

      {/* Footer hidden on chat page to give it full viewport space */}
      {!isChatPage && (
        <footer
          className="bg-card border-t border-border mt-auto"
          data-ocid="layout.footer"
          style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
            {/* 3-column grid: stacked on mobile, side-by-side on md+ */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mb-8">
              {/* Brand */}
              <div className="sm:col-span-2 md:col-span-1">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center shadow-subtle">
                    <Zap
                      className="w-3.5 h-3.5 text-primary-foreground fill-current"
                      aria-hidden="true"
                    />
                  </div>
                  <span className="font-display font-bold text-lg tracking-tight">
                    <span className="text-foreground">Spar</span>
                    <span className="text-primary">kon</span>
                  </span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
                  Instant anonymous conversations with real people. No profiles,
                  no emails — just genuine connections.
                </p>
              </div>

              {/* Quick Links */}
              <div>
                <h3 className="font-semibold text-sm text-foreground mb-3">
                  Quick Links
                </h3>
                <ul className="space-y-0.5">
                  {[
                    { to: "/", label: "Start Chatting" },
                    { to: "/how-it-works", label: "How It Works" },
                    { to: "/safety", label: "Safety Info" },
                  ].map((l) => (
                    <li key={l.to}>
                      <Link
                        to={l.to}
                        className="text-sm text-muted-foreground hover:text-foreground transition-all duration-200 min-h-[2.75rem] flex items-center"
                        data-ocid={`footer.${l.label.toLowerCase().replace(/ /g, "_")}_link`}
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Safety pledge */}
              <div>
                <h3 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-1.5">
                  <Shield
                    className="w-4 h-4 text-secondary"
                    aria-hidden="true"
                  />
                  Safety Pledge
                </h3>
                <ul className="space-y-2">
                  {[
                    "Content filtering on every message",
                    "One-tap reporting for bad actors",
                    "Anonymous by design",
                  ].map((item) => (
                    <li
                      key={item}
                      className="text-sm text-muted-foreground flex items-start gap-2"
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-accent inline-block mt-1.5 shrink-0"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Bottom bar */}
            <div className="border-t border-border pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
              <p className="text-xs text-muted-foreground">
                © {year}. Built with{" "}
                <Heart
                  className="inline w-3 h-3 text-destructive fill-current mx-0.5"
                  aria-hidden="true"
                />{" "}
                using{" "}
                <a
                  href={utmLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  caffeine.ai
                </a>
              </p>
              <p className="text-xs text-muted-foreground">
                Be kind. Stay safe. Spark real connections.
              </p>
            </div>
          </div>
        </footer>
      )}

      <Toaster richColors position="top-right" />
    </div>
  );
}
