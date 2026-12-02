"use client";

import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setLang, useLang } from "./use-lang";

/** Switches between Korean and English. The choice is kept in the `lang` cookie. */
export function LanguageToggle() {
  const lang = useLang();
  const next = lang === "en" ? "ko" : "en";
  return (
    <Button type="button" variant="ghost" size="lg" className="px-2 sm:px-2.5" onClick={() => setLang(next)}
      aria-label={next === "en" ? "Switch to English" : "한국어로 보기"} lang={next}>
      <Languages data-icon="inline-start" className="max-sm:hidden" />{next === "en" ? "EN" : "한국어"}
    </Button>
  );
}

/**
 * Runs in <head> before the page paints: picks the language from the cookie, or from the browser
 * (Korean browsers get Korean, everyone else English), so <T> shows the right text at once.
 */
export const languageScript = `(function(){try{var m=document.cookie.match(/(?:^|; )lang=(ko|en)/);var l=m?m[1]:((navigator.language||"").toLowerCase().indexOf("ko")===0?"ko":"en");document.documentElement.dataset.lang=l;document.documentElement.lang=l;}catch(e){}})();`;
