"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * useMediaQuery
 *
 * Membaca status media query secara reaktif tanpa hydration mismatch:
 * server snapshot selalu `false`, lalu disinkronkan di klien melalui
 * `useSyncExternalStore` (tanpa setState di dalam useEffect).
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onStoreChange);
      return () => mql.removeEventListener("change", onStoreChange);
    },
    [query],
  );

  const getSnapshot = useCallback(
    () => window.matchMedia(query).matches,
    [query],
  );

  const getServerSnapshot = useCallback(() => false, []);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
