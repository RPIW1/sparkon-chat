import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface NavigationProps {
  onlineCount?: number;
}

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/safety", label: "Safety" },
];

export function Navigation({ onlineCount }: NavigationProps) {
  const currentPath = useRouterState({ select: (s) => s.location.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLElement>(null);

  // Scroll-based shadow elevation
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on route change
  const prevPath = useRef(currentPath);
  if (prevPath.current !== currentPath) {
    prevPath.current = currentPath;
    if (mobileOpen) setMobileOpen(false);
  }

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Close on Escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileOpen) setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <header
      className={[
        "sticky top-0 z-50 bg-card border-b border-border transition-shadow duration-200",
        scrolled ? "shadow-elevated" : "shadow-subtle",
      ].join(" ")}
      style={{ paddingTop: "env(safe-area-inset-top)" }}
      data-ocid="nav.header"
    >
      {/* Main bar */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-3">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 group shrink-0 min-h-[2.75rem]"
          data-ocid="nav.logo_link"
          aria-label="Sparkon home"
        >
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-primary flex items-center justify-center shadow-subtle transition-all duration-200 group-hover:scale-105 group-hover:brightness-110">
            <Zap
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary-foreground fill-current"
              aria-hidden="true"
            />
          </div>
          <span className="font-display font-bold text-lg sm:text-xl tracking-tight">
            <span className="text-foreground">Spar</span>
            <span className="text-primary">kon</span>
          </span>
        </Link>

        {/* Desktop nav — tablet+ */}
        <nav
          className="hidden md:flex items-center gap-0.5 flex-1 justify-center"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map((link) => {
            const active = currentPath === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={[
                  "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 min-h-[2.75rem] flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60 active:bg-muted",
                ].join(" ")}
                data-ocid={`nav.${link.label.toLowerCase().replace(/ /g, "_")}_link`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Desktop online badge */}
          {onlineCount !== undefined && (
            <Badge
              variant="outline"
              className="hidden md:flex items-center gap-1.5 bg-accent/10 border-accent/30 text-accent-foreground font-semibold text-xs px-2.5 py-1.5 rounded-full select-none"
              data-ocid="nav.online_count_badge"
            >
              <span
                className="w-2 h-2 rounded-full bg-accent pulse-spark inline-block shrink-0"
                aria-hidden="true"
              />
              {onlineCount.toLocaleString()} online
            </Badge>
          )}

          {/* Mobile compact online count — dot + number only */}
          {onlineCount !== undefined && (
            <span
              className="md:hidden flex items-center gap-1.5 text-xs font-semibold text-accent select-none"
              data-ocid="nav.online_count_mobile"
              aria-label={`${onlineCount.toLocaleString()} people online`}
            >
              <span
                className="w-1.5 h-1.5 rounded-full bg-accent pulse-spark inline-block shrink-0"
                aria-hidden="true"
              />
              {onlineCount >= 1000
                ? `${(onlineCount / 1000).toFixed(1)}k`
                : onlineCount}
            </span>
          )}

          {/* Hamburger — mobile only */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden w-11 h-11 touch-target rounded-xl transition-all duration-200"
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            onClick={() => setMobileOpen((v) => !v)}
            data-ocid="nav.mobile_menu_toggle"
          >
            <span className="relative w-5 h-5 inline-flex items-center justify-center">
              <Menu
                className={[
                  "w-5 h-5 absolute transition-all duration-200",
                  mobileOpen
                    ? "opacity-0 scale-75 rotate-90"
                    : "opacity-100 scale-100 rotate-0",
                ].join(" ")}
                aria-hidden="true"
              />
              <X
                className={[
                  "w-5 h-5 absolute transition-all duration-200",
                  mobileOpen
                    ? "opacity-100 scale-100 rotate-0"
                    : "opacity-0 scale-75 -rotate-90",
                ].join(" ")}
                aria-hidden="true"
              />
            </span>
          </Button>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      <div
        className={[
          "md:hidden overflow-hidden transition-all duration-300 ease-out",
          mobileOpen
            ? "max-h-[500px] opacity-100"
            : "max-h-0 opacity-0 pointer-events-none",
        ].join(" ")}
        aria-hidden={!mobileOpen}
      >
        <nav
          id="mobile-nav-menu"
          ref={menuRef}
          className="border-t border-border bg-card"
          aria-label="Mobile navigation"
          data-ocid="nav.mobile_menu"
          style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        >
          <ul className="px-3 pt-3 pb-2 flex flex-col gap-1">
            {NAV_LINKS.map((link, i) => {
              const active = currentPath === link.to;
              return (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className={[
                      "flex items-center gap-3 px-4 py-3.5 rounded-xl text-base font-medium transition-all duration-150 w-full min-h-[3.5rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "bg-primary/10 text-primary font-semibold"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/60 active:bg-muted/80",
                    ].join(" ")}
                    data-ocid={`nav.mobile_${link.label.toLowerCase().replace(/ /g, "_")}_link.${i + 1}`}
                  >
                    {active && (
                      <span
                        className="w-1 h-5 rounded-full bg-primary shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Online count footer strip */}
          {onlineCount !== undefined && (
            <div className="px-4 pb-4 pt-2 border-t border-border/50">
              <div className="flex items-center gap-2 text-sm">
                <span
                  className="w-2 h-2 rounded-full bg-accent pulse-spark inline-block shrink-0"
                  aria-hidden="true"
                />
                <span className="text-muted-foreground">
                  <span className="font-semibold text-accent">
                    {onlineCount.toLocaleString()}
                  </span>{" "}
                  people chatting right now
                </span>
              </div>
            </div>
          )}
        </nav>
      </div>

      {/* Backdrop — closes menu on outside tap */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[-1] md:hidden"
          style={{ top: "calc(3.5rem + env(safe-area-inset-top, 0px))" }}
          onClick={() => setMobileOpen(false)}
          onKeyDown={(e) => e.key === "Enter" && setMobileOpen(false)}
          role="button"
          tabIndex={-1}
          aria-label="Close menu"
        />
      )}
    </header>
  );
}
