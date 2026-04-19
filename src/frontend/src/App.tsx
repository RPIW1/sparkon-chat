import { Layout } from "@/components/Layout";
import { Skeleton } from "@/components/ui/skeleton";
import {
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Suspense, lazy } from "react";

// ─── Lazy pages ───────────────────────────────────────────────────────────────
const LobbyPage = lazy(() =>
  import("@/pages/LobbyPage").then((m) => ({ default: m.LobbyPage })),
);
const ChatPage = lazy(() =>
  import("@/pages/ChatPage").then((m) => ({ default: m.ChatPage })),
);
const HowItWorksPage = lazy(() =>
  import("@/pages/HowItWorksPage").then((m) => ({ default: m.HowItWorksPage })),
);
const SafetyPage = lazy(() =>
  import("@/pages/SafetyPage").then((m) => ({ default: m.SafetyPage })),
);

// ─── Page loading fallback ────────────────────────────────────────────────────
function PageLoader() {
  return (
    <div className="flex-1 flex flex-col gap-4 p-8 max-w-2xl mx-auto w-full">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-64 w-full rounded-xl mt-4" />
    </div>
  );
}

// ─── Routes ───────────────────────────────────────────────────────────────────
const rootRoute = createRootRoute({ component: Layout });

const lobbyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <LobbyPage />
    </Suspense>
  ),
});

const chatRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/chat",
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <ChatPage />
    </Suspense>
  ),
});

const howItWorksRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/how-it-works",
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <HowItWorksPage />
    </Suspense>
  ),
});

const safetyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/safety",
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <SafetyPage />
    </Suspense>
  ),
});

const routeTree = rootRoute.addChildren([
  lobbyRoute,
  chatRoute,
  howItWorksRoute,
  safetyRoute,
]);

const router = createRouter({ routeTree });

// ─── Type-safe router registration ────────────────────────────────────────────
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

// ─── App root ────────────────────────────────────────────────────────────────
export default function App() {
  return <RouterProvider router={router} />;
}
