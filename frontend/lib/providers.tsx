"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { useAuth } from "./auth";

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { refetchOnWindowFocus: false, staleTime: 30_000, retry: 1 },
        },
      }),
  );
  const refresh = useAuth((s) => s.refresh);
  const setHydrated = useAuth((s) => s.setHydrated);

  useEffect(() => {
    // The auth refresh call is non-critical for the first paint — defer it
    // to `requestIdleCallback` so the browser can prioritize layout/paint
    // for LCP. Saves ~50-150 ms of main-thread time on slow devices.
    const ric =
      (typeof window !== "undefined" &&
        (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number })
          .requestIdleCallback) ||
      ((cb: () => void) => setTimeout(cb, 0));
    const id = ric(
      () => {
        refresh().finally(setHydrated);
      },
      { timeout: 1500 },
    );
    return () => {
      const cic =
        (typeof window !== "undefined" &&
          (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback) ||
        clearTimeout;
      cic(id as number);
    };
  }, [refresh, setHydrated]);

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
