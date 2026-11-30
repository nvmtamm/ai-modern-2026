import { AnimatePresence, MotionConfig } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MemberDetailModal } from "@/components/MemberDetailModal";
import { createFetchTeamClient, type TeamApiClient } from "@/lib/teamClient";
import HomePage from "@/pages/HomePage";
import { MemberDetailPage } from "@/pages/MemberDetailPage";

export interface AppProps {
  client?: TeamApiClient;
}

interface RouteState {
  routeMemberId: string | null;
  modalMemberId: string | null;
}

function readRouteState(): RouteState {
  const pathname = window.location.pathname;
  const match = /^\/members\/([^/]+)\/?$/.exec(pathname);
  if (match && match[1]) {
    return {
      routeMemberId: decodeURIComponent(match[1]),
      modalMemberId: null,
    };
  }

  const params = new URLSearchParams(window.location.search);
  const memberParam = params.get("member");
  return {
    routeMemberId: null,
    modalMemberId: memberParam && memberParam.trim().length > 0 ? memberParam : null,
  };
}

/** Root application managing HomePage, URL-synced ?member= detail modal, and /members/:id route. */
export default function App({ client }: AppProps) {
  const resolvedClient = useMemo(
    () => client ?? createFetchTeamClient(),
    [client],
  );
  const [routeState, setRouteState] = useState<RouteState>(readRouteState);

  useEffect(() => {
    const onPopState = () => {
      setRouteState(readRouteState());
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const handleOpenMemberModal = useCallback((id: string) => {
    const url = new URL(window.location.href);
    url.pathname = "/";
    url.searchParams.set("member", id);
    window.history.pushState({}, "", `${url.pathname}${url.search}`);
    setRouteState({ routeMemberId: null, modalMemberId: id });
  }, []);

  const handleCloseModal = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete("member");
    window.history.pushState({}, "", `${url.pathname}${url.search}`);
    setRouteState({ routeMemberId: null, modalMemberId: null });
  }, []);

  const handleNavigateHome = useCallback(() => {
    window.history.pushState({}, "", "/");
    setRouteState({ routeMemberId: null, modalMemberId: null });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      {routeState.routeMemberId ? (
        <MemberDetailPage
          memberId={routeState.routeMemberId}
          client={resolvedClient}
          onNavigateHome={handleNavigateHome}
        />
      ) : (
        <>
          <HomePage client={resolvedClient} onSelectMember={handleOpenMemberModal} />
          <AnimatePresence>
            {routeState.modalMemberId ? (
              <MemberDetailModal
                key={routeState.modalMemberId}
                memberId={routeState.modalMemberId}
                client={resolvedClient}
                onClose={handleCloseModal}
              />
            ) : null}
          </AnimatePresence>
        </>
      )}
    </MotionConfig>
  );
}
