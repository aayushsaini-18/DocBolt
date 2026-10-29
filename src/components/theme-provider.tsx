import { flushSync } from "react-dom";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

type Theme = "light" | "dark";

interface ThemeCtx {
  theme: Theme;
  /** Optional origin (viewport coords) so the bolt can emerge from the toggle. */
  toggle: (origin?: { x: number; y: number }) => void;
  setTheme: (t: Theme) => void;
}

const Ctx = createContext<ThemeCtx | null>(null);

const BOLT_MS = 460;

function BoltBurst({ x, y }: { x: number; y: number }) {
  // Short curved path: out from the toggle, arc, and back into it.
  const path = "M 0 0 C 34 -30, 74 -6, 58 26 C 46 50, 12 44, 0 0";
  return (
    <>
      <span
        className="dbolt-fx dbolt-fx-ripple"
        style={{ left: x, top: y, width: 320, height: 320, marginLeft: -160, marginTop: -160 }}
      />
      <span
        className="dbolt-fx dbolt-fx-trail"
        style={{ left: x, top: y, width: 150, height: 150, marginLeft: -75, marginTop: -75 }}
      />
      <svg
        className="dbolt-fx dbolt-fx-bolt"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        aria-hidden="true"
        style={{
          left: x,
          top: y,
          marginLeft: -9,
          marginTop: -9,
          offsetPath: `path("${path}")`,
        }}
      >
        <defs>
          <linearGradient id="dbolt-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--brand)" />
            <stop offset="100%" stopColor="oklch(0.78 0.13 225)" />
          </linearGradient>
        </defs>
        <path d="M13 2 L4 14h6l-1 8 9-12h-6l1-8z" fill="url(#dbolt-grad)" />
      </svg>
    </>
  );
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  const [burst, setBurst] = useState<{ x: number; y: number; key: number } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const stored = (typeof window !== "undefined" && localStorage.getItem("theme")) as Theme | null;
    // Dark mode is the default DocBolt experience; only an explicit choice overrides it.
    const initial: Theme = stored ?? "dark";
    setThemeState(initial);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    },
    [],
  );

  const toggle = useCallback((origin?: { x: number; y: number }) => {
    const root = document.documentElement;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      setThemeState((t) => (t === "dark" ? "light" : "dark"));
      return;
    }

    if (origin) setBurst({ ...origin, key: Date.now() });

    const swap = () => setThemeState((t) => (t === "dark" ? "light" : "dark"));
    const startVT = (
      document as Document & {
        startViewTransition?: (cb: () => void) => { finished: Promise<void> };
      }
    ).startViewTransition?.bind(document);

    if (startVT) {
      // One GPU-composited cross-fade of a page snapshot: no per-element
      // transitions, no re-layout, no remounting — just opacity on two layers.
      root.classList.add("theme-vt");
      const vt = startVT(() => flushSync(swap));
      vt.finished.finally(() => root.classList.remove("theme-vt"));
    } else {
      root.classList.add("theme-transitioning");
      timers.current.push(setTimeout(swap, 30));
      timers.current.push(
        setTimeout(() => root.classList.remove("theme-transitioning"), BOLT_MS + 60),
      );
    }

    timers.current.push(setTimeout(() => setBurst(null), BOLT_MS + 60));
  }, []);

  const value = useMemo<ThemeCtx>(
    () => ({ theme, setTheme: setThemeState, toggle }),
    [theme, toggle],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      {burst && <BoltBurst key={burst.key} x={burst.x} y={burst.y} />}
    </Ctx.Provider>
  );
}

export function useTheme() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useTheme must be used inside ThemeProvider");
  return c;
}
