"use client";

import { useCallback, useSyncExternalStore } from "react";
import { LANG_COOKIE, translate, type Lang } from "@/lib/i18n/translate";

/**
 * The current language in client components, for text that can't use <T>: attributes
 * (placeholder, aria-label), <option> text, chart labels. Server render and hydration use Korean;
 * the value switches right after hydration.
 */
const EVENT = "langchange";

function read(): Lang {
  return document.documentElement.dataset.lang === "en" ? "en" : "ko";
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

export function useLang(): Lang {
  return useSyncExternalStore(subscribe, read, () => "ko");
}

/** `t("저장")` → "Save" in English mode, "저장" in Korean mode. */
export function useT() {
  const lang = useLang();
  return useCallback((text: string) => (lang === "en" ? translate(text) : text), [lang]);
}

export function setLang(lang: Lang) {
  const root = document.documentElement;
  root.dataset.lang = lang;
  root.lang = lang;
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
  window.dispatchEvent(new Event(EVENT));
}
