"use client";

import { createContext, useContext, useEffect, useState } from "react";

const LANG_KEY = "maikada_lang";

const LanguageContext = createContext(null);

const defaultT = (value, fallback = "") => {
  if (value == null) return fallback;
  if (typeof value === "string") return value;
  if (typeof value === "object") {
    return value.en || value.bn || fallback;
  }
  return fallback;
};

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState("en");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === "bn" || saved === "en") {
        setLangState(saved);
        document.documentElement.lang = saved === "bn" ? "bn" : "en";
      }
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  const setLang = (next) => {
    if (next !== "en" && next !== "bn") return;
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      /* ignore */
    }
    if (typeof document !== "undefined") {
      document.documentElement.lang = next === "bn" ? "bn" : "en";
    }
  };

  const toggleLang = () => setLang(lang === "en" ? "bn" : "en");

  const t = (value, fallback = "") => {
    if (value == null) return fallback;
    if (typeof value === "string") return value;
    if (typeof value === "object") {
      return value[lang] || value.en || value.bn || fallback;
    }
    return fallback;
  };

  return (
    <LanguageContext.Provider
      value={{ lang, setLang, toggleLang, t, ready, isBn: lang === "bn" }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: "en",
      setLang: () => {},
      toggleLang: () => {},
      t: defaultT,
      ready: false,
      isBn: false,
    };
  }
  return ctx;
}