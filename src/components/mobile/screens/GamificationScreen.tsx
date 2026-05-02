import { useLang } from "@/i18n/LanguageContext";
import { Trophy, Wifi } from "lucide-react";
import { useApp } from "@/state/AppState";

export const GamificationScreen = () => {
  const { tr } = useLang();
  const { points, dataMb, challenges, bumpChallenge, userName } = useApp();

  const ranks = [
    { name: "Aïda N.", pts: 4820 },
    { name: userName, pts: points, me: true },
    { name: "Moussa D.", pts: 3120 },
  ].sort((a, b) => b.pts - a.pts);

  return (
    <div className="animate-slide-up space-y-5 px-5 pb-6 pt-2">
      <div>
        <h1 className="font-display text-2xl font-bold">{tr("mod_game")}</h1>
        <p className="text-sm text-muted-foreground">{tr("mod_game_desc")}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-primary-gradient p-4 text-primary-foreground">
          <Trophy className="h-5 w-5" />
          <p className="mt-2 text-[11px] uppercase tracking-wider opacity-80">{tr("game_points")}</p>
          <p className="font-display text-2xl font-black">{points.toLocaleString()}</p>
        </div>
        <div className="rounded-2xl bg-accent-gradient p-4 text-white">
          <Wifi className="h-5 w-5" />
          <p className="mt-2 text-[11px] uppercase tracking-wider opacity-80">{tr("game_data_won")}</p>
          <p className="font-display text-2xl font-black">{(dataMb / 1024).toFixed(2)} GB</p>
        </div>
      </div>

      <div>
        <h3 className="mb-2.5 font-display text-sm font-semibold">Défis actifs</h3>
        <div className="space-y-2.5">
          {challenges.map((c) => (
            <button
              key={c.id}
              onClick={() => bumpChallenge(c.id, 10)}
              className="w-full rounded-2xl border border-border bg-card-gradient p-3.5 text-left transition hover:border-primary/40"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary/20 text-lg">
                  {c.icon}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{c.name}</p>
                  <p className="text-[11px] text-muted-foreground">Récompense : {c.reward}</p>
                </div>
                <p className="font-display text-sm font-bold text-primary">{c.progress}%</p>
              </div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-primary-gradient transition-all duration-500"
                  style={{ width: `${c.progress}%` }}
                />
              </div>
            </button>
          ))}
          <p className="text-center text-[10px] text-muted-foreground">Tape un défi pour progresser de +10%</p>
        </div>
      </div>

      <div>
        <h3 className="mb-2.5 font-display text-sm font-semibold">{tr("game_rank")}</h3>
        <div className="space-y-1.5">
          {ranks.map((r, i) => (
            <div
              key={r.name}
              className={`flex items-center gap-3 rounded-xl border p-3 ${
                r.me ? "border-primary/40 bg-primary/5" : "border-border bg-card/60"
              }`}
            >
              <span className="font-display text-sm font-bold text-muted-foreground">#{i + 1}</span>
              <p className={`flex-1 text-sm ${r.me ? "font-semibold text-primary" : ""}`}>
                {r.me ? "Toi" : r.name}
              </p>
              <p className="font-display text-sm font-bold">{r.pts.toLocaleString()}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
