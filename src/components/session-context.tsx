"use client";

import { createContext, useContext, useEffect, useState } from "react";

const SessionContext = createContext(false);

export function SessionProvider({
  initialLoggedIn,
  serverRendered,
  children,
}: {
  initialLoggedIn: boolean;
  serverRendered: boolean;
  children: React.ReactNode;
}) {
  const [loggedIn, setLoggedIn] = useState(initialLoggedIn);

  useEffect(() => {
    if (serverRendered) {
      setLoggedIn(initialLoggedIn);
      return;
    }
    let active = true;
    const refresh = () => {
      fetch("/_session-status", { cache: "no-cache", credentials: "same-origin" })
        .then((response) => (response.ok ? response.json() : null))
        .then((data: { loggedIn?: boolean } | null) => {
          if (active && data) setLoggedIn(Boolean(data.loggedIn));
        })
        .catch(() => {});
    };
    refresh();
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) refresh();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => {
      active = false;
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [initialLoggedIn, serverRendered]);

  return <SessionContext.Provider value={loggedIn}>{children}</SessionContext.Provider>;
}

export function useLoggedIn() {
  return useContext(SessionContext);
}
