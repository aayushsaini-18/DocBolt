import { useCallback, useEffect, useState } from "react";

/** SSR-safe localStorage-backed state. */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      let raw = localStorage.getItem(key);
      if (raw == null && key.startsWith("docbolt:")) {
        // Migrate data stored under the previous brand prefix.
        const legacyKey = key.replace(/^docbolt:/, "doclify:");
        raw = localStorage.getItem(legacyKey);
        if (raw != null) localStorage.removeItem(legacyKey);
      }
      if (raw != null) setValue(JSON.parse(raw) as T);
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, [key]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* ignore quota */
    }
  }, [key, value, hydrated]);

  const reset = useCallback(() => setValue(initial), [initial]);
  return [value, setValue, { hydrated, reset }] as const;
}