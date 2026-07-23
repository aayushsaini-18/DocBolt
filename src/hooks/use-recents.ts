import { useCallback, useEffect } from "react";
import { useLocalStorage } from "./use-local-storage";

const KEY = "doclify:recents:v1";
const MAX = 8;

export function useRecents() {
  const [list, setList] = useLocalStorage<string[]>(KEY, []);

  const record = useCallback(
    (slug: string) =>
      setList((prev) => [slug, ...prev.filter((s) => s !== slug)].slice(0, MAX)),
    [setList],
  );

  return { recents: list, record };
}

/** Convenience hook that records a slug once when the component mounts. */
export function useRecordRecent(slug: string) {
  const { record } = useRecents();
  useEffect(() => {
    record(slug);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);
}