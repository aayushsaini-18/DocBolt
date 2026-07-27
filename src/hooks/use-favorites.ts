import { useCallback } from "react";
import { useLocalStorage } from "./use-local-storage";

const KEY = "docbolt:favorites:v1";

export function useFavorites() {
  const [list, setList] = useLocalStorage<string[]>(KEY, []);

  const has = useCallback((slug: string) => list.includes(slug), [list]);
  const toggle = useCallback(
    (slug: string) =>
      setList((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [slug, ...prev])),
    [setList],
  );
  return { favorites: list, has, toggle };
}