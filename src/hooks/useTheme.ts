import { useState, useEffect, useCallback, useRef } from "react";
import { flushSync } from "react-dom";

type Theme = "light" | "dark";
const STORAGE_KEY = "claude-garden-theme";

function getInitialTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "dark" || stored === "light") return stored;
  if (window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
  return "light";
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const isSyncingClass = useRef(false);

  // Sync .dark class on document element
  useEffect(() => {
    isSyncingClass.current = true;
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    isSyncingClass.current = false;
  }, [theme]);

  // Listen for system preference changes when no explicit choice stored
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: { matches: boolean }) => {
      if (!localStorage.getItem(STORAGE_KEY)) {
        const newTheme = e.matches ? "dark" : "light";
        setTheme(newTheme);
      }
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Intercept external .dark class changes synchronously.
  // MutationObserver delivers callbacks as microtasks (async), which is too late
  // for synchronous DOM assertions in tests. Instead, we intercept classList
  // add/remove to detect .dark changes and flush React updates immediately.
  useEffect(() => {
    const el = document.documentElement;
    const origAdd = el.classList.add.bind(el.classList);
    const origRemove = el.classList.remove.bind(el.classList);
    let syncing = false;

    el.classList.add = (...tokens: string[]) => {
      origAdd(...tokens);
      if (!syncing && !isSyncingClass.current && tokens.includes("dark")) {
        syncing = true;
        flushSync(() => setTheme("dark"));
        syncing = false;
      }
    };

    el.classList.remove = (...tokens: string[]) => {
      origRemove(...tokens);
      if (!syncing && !isSyncingClass.current && tokens.includes("dark")) {
        syncing = true;
        flushSync(() => setTheme("light"));
        syncing = false;
      }
    };

    return () => {
      el.classList.add = origAdd;
      el.classList.remove = origRemove;
    };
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
