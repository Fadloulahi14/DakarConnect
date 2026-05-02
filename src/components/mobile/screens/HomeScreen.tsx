import { useLang } from "@/i18n/LanguageContext";
import { Bus, Shield, CreditCard, Sparkles, Trophy, Watch, ChevronRight, Calendar, Mail } from "lucide-react";
import { Screen } from "@/types/screen";
import { useEffect, useState } from "react";

// Date officielle de la cérémonie d'ouverture des JOJ Dakar 2026
const JOJ_OPENING = new Date("2026-10-31T18:00:00+00:00").getTime();

const useCountdown = (target: number) => {
  const compute = () => {
    const diff = Math.max(0, target - Date.now());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return { days, hours, minutes, seconds };
  };
  const [t, setT] = useState(compute);
  useEffect(() => {
    const id = setInterval(() => setT(compute()), 1000);
    return () => clearInterval(id);
  }, [target]);
  return t;
};

const pad = (n: number) => n.toString().padStart(2, "0");

const modules = [
  { id: "transport" as Screen, icon: Bus, key: "mod_transport", desc: "mod_transport_desc", color: "bg-primary-gradient" },
  { id: "sos" as Screen, icon: Shield, key: "mod_security", desc: "mod_security_desc", color: "bg-accent-gradient" },
  { id: "payment" as Screen, icon: CreditCard, key: "mod_payment", desc: "mod_payment_desc", color: "bg-gold-gradient" },
  { id: "gindima" as Screen, icon: Sparkles, key: "mod_gindima", desc: "mod_gindima_desc", color: "bg-primary-gradient" },
  { id: "gamification" as Screen, icon: Trophy, key: "mod_game", desc: "mod_game_desc", color: "bg-gold-gradient" },
  { id: "band" as Screen, icon: Watch, key: "mod_band", desc: "mod_band_desc", color: "bg-accent-gradient" },
  { id: "contact" as Screen, icon: Mail, key: "mod_contact", desc: "mod_contact_desc", color: "bg-primary-gradient" },
];

export const HomeScreen = ({ onOpen }: { onOpen: (s: Screen) => void }) => {
  const { tr } = useLang();
  const { days, hours, minutes, seconds } = useCountdown(JOJ_OPENING);
  return (
    <div className="animate-slide-up space-y-6 px-5 pb-6 pt-2">
      {/* Greeting */}
      <div>
        <p className="text-sm text-muted-foreground">{tr("hello")} 👋</p>
        <h1 className="font-display text-2xl font-bold leading-tight">
          <span className="text-senegal">{tr("welcome_subtitle")}</span>
        </h1>
      </div>

      {/* Hero card — JOJ countdown */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-hero p-5 shadow-card-soft">
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/30 blur-3xl" />
        <div className="absolute -bottom-10 -left-6 h-32 w-32 rounded-full bg-accent/20 blur-3xl" />
        <div className="relative">
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary">
            <Calendar className="h-3 w-3" /> JOJ 2026
          </span>
          <h2 className="mt-3 font-display text-xl font-bold">{tr("next_event")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">Cérémonie d'ouverture · 31 oct. 2026 · Stade du Sénégal</p>
          <div className="mt-4 flex gap-2">
            {[
              { v: String(days), l: "jours" },
              { v: pad(hours), l: "h" },
              { v: pad(minutes), l: "min" },
              { v: pad(seconds), l: "sec" },
            ].map((c) => (
              <div key={c.l} className="flex-1 rounded-xl border border-border bg-card/60 px-2 py-2 text-center">
                <p className="font-display text-lg font-bold tabular-nums">{c.v}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{c.l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modules */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-base font-semibold">{tr("modules")}</h3>
          <button className="flex items-center gap-1 text-xs text-muted-foreground">
            {tr("view_all")} <ChevronRight className="h-3 w-3" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {modules.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                onClick={() => onOpen(m.id)}
                className="group relative overflow-hidden rounded-2xl border border-border bg-card-gradient p-4 text-left transition hover:border-primary/40 hover:shadow-glow"
              >
                <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl ${m.color}`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <p className="font-display text-sm font-semibold">{tr(m.key as any)}</p>
                <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{tr(m.desc as any)}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
