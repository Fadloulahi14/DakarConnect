import { useLang } from "@/i18n/LanguageContext";
import { Watch, Battery, Wifi, CreditCard, KeyRound, Siren } from "lucide-react";
import { useApp } from "@/state/AppState";
import { toast } from "sonner";
import { useEffect } from "react";

export const BandScreen = () => {
  const { tr } = useLang();
  const { bandConnected, bandBattery, toggleBand, pay, pushNotif, addPoints } = useApp();

  // Simulate battery slowly draining
  useEffect(() => {
    const i = setInterval(() => {}, 10000);
    return () => clearInterval(i);
  }, []);

  const tapPay = () => {
    if (!bandConnected) return toast.error("Bracelet déconnecté");
    pay("Paiement NFC Jambar Band", 1500, "⌚");
  };
  const tapAccess = () => {
    if (!bandConnected) return toast.error("Bracelet déconnecté");
    addPoints(20, "Accès au site");
    pushNotif({ title: "Accès autorisé", body: "Stade du Sénégal · porte B" });
    toast.success("Accès autorisé · porte B");
  };
  const tapSos = () => {
    pushNotif({ title: "SOS Bracelet", body: "Alerte physique déclenchée depuis le Jambar Band" });
    toast.error("🚨 SOS bracelet déclenché");
  };

  return (
    <div className="animate-slide-up space-y-5 px-5 pb-6 pt-2">
      <div>
        <h1 className="font-display text-2xl font-bold">Jambar Band</h1>
        <p className="text-sm text-muted-foreground">{tr("mod_band_desc")}</p>
      </div>

      <button
        onClick={toggleBand}
        className="relative w-full overflow-hidden rounded-3xl border border-border bg-hero p-6 text-center shadow-card-soft transition hover:border-primary/40"
      >
        <div className="absolute -bottom-10 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-primary/30 blur-3xl" />
        <div className="relative">
          <div
            className={`mx-auto flex h-28 w-28 items-center justify-center rounded-full ${
              bandConnected ? "bg-primary-gradient shadow-glow" : "bg-muted"
            }`}
          >
            <Watch className="h-14 w-14 text-white" />
          </div>
          <p
            className={`mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
              bandConnected ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${bandConnected ? "animate-pulse bg-primary" : "bg-muted-foreground"}`} />
            {bandConnected ? tr("band_status") : "Déconnecté"}
          </p>
          <p className="mt-3 text-xs text-muted-foreground">{tr("band_tap")}</p>
          <div className="mt-4 flex justify-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5">
              <Battery className="h-4 w-4 text-primary" /> {tr("band_battery")} {bandBattery}%
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Wifi className="h-4 w-4 text-primary" /> NFC
            </span>
          </div>
          <p className="mt-3 text-[10px] text-muted-foreground">Tape pour {bandConnected ? "déconnecter" : "connecter"}</p>
        </div>
      </button>

      <div className="grid grid-cols-3 gap-2.5">
        {[
          { icon: KeyRound, label: "Accès sites", action: tapAccess },
          { icon: CreditCard, label: "Paiement", action: tapPay },
          { icon: Siren, label: "SOS physique", action: tapSos },
        ].map((a, i) => {
          const Icon = a.icon;
          return (
            <button
              key={i}
              onClick={a.action}
              className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-card-gradient p-3.5 transition hover:border-primary/40 active:scale-95"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15">
                <Icon className="h-4 w-4 text-primary" />
              </span>
              <span className="text-[11px] font-medium">{a.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
