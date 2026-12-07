import { useSyncExternalStore, useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "theme";
const LISTENERS = new Set();

function getSystemTheme() {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getStoredPreference() {
  if (typeof window === "undefined") return "system";
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "light" || stored === "dark" || stored === "system") return stored;
  // Migrate legacy two-state values; treat missing as system
  return "system";
}

function resolveTheme(preference) {
  if (preference === "light" || preference === "dark") return preference;
  return getSystemTheme();
}

function applyResolved(resolved) {
  const root = document.documentElement;
  if (resolved === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  root.style.colorScheme = resolved;
  // theme-color for browser chrome
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", resolved === "dark" ? "#0A0A0A" : "#FFFFFF");
  }
}

function notify() {
  LISTENERS.forEach((fn) => fn());
}

function subscribe(callback) {
  LISTENERS.add(callback);
  return () => LISTENERS.delete(callback);
}

function getSnapshot() {
  return getStoredPreference();
}

function getServerSnapshot() {
  return "system";
}

/**
 * Shared light / dark / system theme store.
 * All useTheme() callers share the same preference via useSyncExternalStore.
 */
export function useTheme() {
  const preference = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [mounted, setMounted] = useState(false);
  const [resolved, setResolved] = useState("light");

  useEffect(() => {
    setMounted(true);
    const next = resolveTheme(preference);
    setResolved(next);
    applyResolved(next);
  }, [preference]);

  // Follow OS changes when preference is "system"
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (getStoredPreference() === "system") {
        const next = resolveTheme("system");
        setResolved(next);
        applyResolved(next);
        notify();
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Cross-tab sync
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) notify();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setTheme = useCallback((next) => {
    const value = next === "dark" || next === "light" || next === "system" ? next : "system";
    localStorage.setItem(STORAGE_KEY, value);
    const resolvedNext = resolveTheme(value);
    applyResolved(resolvedNext);
    notify();
  }, []);

  const toggleTheme = useCallback(() => {
    // Cycle: light → dark → system → light
    const order = ["light", "dark", "system"];
    const idx = order.indexOf(preference);
    const next = order[(idx + 1) % order.length];
    setTheme(next);
  }, [preference, setTheme]);

  return {
    /** Stored preference: light | dark | system */
    theme: preference,
    /** Actual applied theme: light | dark */
    resolvedTheme: resolved,
    setTheme,
    toggleTheme,
    mounted,
  };
}
