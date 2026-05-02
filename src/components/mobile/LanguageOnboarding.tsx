import { useLang } from "@/i18n/LanguageContext";
import { LANGUAGES, Lang } from "@/i18n/translations";
import { ArrowRight } from "lucide-react";
import { useState } from "react";

export const LanguageOnboarding = ({ onDone }: { onDone: () => void }) => {
  const { tr, lang, setLang } = useLang();
  const [selected, setSelected] = useState<Lang>(lang);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-hero px-6 pb-8 pt-12 md:min-h-[880px]">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <img src="/logo.jpeg" alt="Dakar Connect" className="h-24 w-24 rounded-3xl object-cover shadow-glow" />
        <h1 className="mt-6 font-display text-3xl font-black">
          <span className="text-senegal">Dakar Connect</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">JOJ Dakar 2026</p>

        <div className="mt-10 w-full">
          <p className="mb-4 font-display text-base font-semibold">{tr("choose_language")}</p>
          <div className="space-y-2.5">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                onClick={() => {
                  setSelected(l.code);
                  setLang(l.code);
                }}
                className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition ${
                  selected === l.code
                    ? "border-primary bg-primary/10 shadow-glow"
                    : "border-border bg-card/60"
                }`}
              >
                <span className="text-2xl">{l.flag}</span>
                <span className="flex-1 font-display font-semibold">{l.label}</span>
                {selected === l.code && <span className="h-3 w-3 rounded-full bg-primary" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        onClick={onDone}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-gradient py-4 font-display font-semibold text-primary-foreground shadow-glow active:scale-[0.98]"
      >
        {tr("continue")} <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
};
