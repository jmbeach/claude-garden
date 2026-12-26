import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type Theme = "light" | "dark";
const STORAGE_KEY = "claude-garden-theme";

// index.html repeats this rule so that it can run before the first paint.
function getInitialTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "dark" || stored === "light") return stored;
  if (window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
  return "light";
}

const ThemeContext = createContext<Theme>("light");
export const ThemeProvider = ThemeContext.Provider;

/** The page's current theme, for any component inside the page. */
export function useCurrentTheme(): Theme {
  return useContext(ThemeContext);
}

/**
 * Holds the page's theme. Call it once, at the top of the page; everything else
 * reads the theme with `useCurrentTheme`.
 */
// @spec THEME-PICK-001, THEME-PICK-002, THEME-PICK-003, THEME-PICK-004, THEME-TOGGLE-001, THEME-TOGGLE-002, THEME-PAGE-001
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: { matches: boolean }) => {
      if (!localStorage.getItem(STORAGE_KEY)) {
        setTheme(e.matches ? "dark" : "light");
      }
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      localStorage.setItem(STORAGE_KEY, next);
      return next;
    });
  }, []);

  return { theme, toggleTheme };
}
