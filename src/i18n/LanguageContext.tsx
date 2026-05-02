import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { Lang, tr, t } from "./translations";

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  tr: (key: keyof typeof t) => string;
};

const LanguageContext = createContext<Ctx | null>(null);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    const stored = typeof window !== "undefined" ? (localStorage.getItem("dc_lang") as Lang | null) : null;
    return stored ?? "fr";
  });

  useEffect(() => {
    localStorage.setItem("dc_lang", lang);
    document.documentElement.lang = lang === "wo" ? "fr" : lang;
  }, [lang]);

  const value = useMemo<Ctx>(
    () => ({ lang, setLang: setLangState, tr: (key) => tr(key, lang) }),
    [lang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLang = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used within LanguageProvider");
  return ctx;
};
