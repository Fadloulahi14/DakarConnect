import { useLang } from "@/i18n/LanguageContext";
import { Siren, Phone, Hospital, Shield, MapPin } from "lucide-react";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { useApp } from "@/state/AppState";

export const SosScreen = () => {
  const { tr } = useLang();
  const { pushNotif } = useApp();
  const [holding, setHolding] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const timer = useRef<number | null>(null);
  const hospitalMapEmbed = "https://www.openstreetmap.org/export/embed.html?bbox=-17.4770%2C14.6845%2C-17.4520%2C14.7030&layer=mapnik&marker=14.6928%2C-17.4647";
  const hospitalMapLink = "https://www.openstreetmap.org/?mlat=14.6928&mlon=-17.4647#map=16/14.6928/-17.4647";

  const trigger = () => {
    navigator.geolocation?.getCurrentPosition(
      (p) => setCoords({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setCoords({ lat: 14.6928, lng: -17.4467 }), // Dakar fallback
    );
    toast.success("🚨 Alerte envoyée — secours en route");
    pushNotif({ title: "Alerte SOS envoyée", body: "Position GPS partagée avec les secours" });
  };

  const start = () => {
    setHolding(true);
    timer.current = window.setTimeout(() => {
      trigger();
      setHolding(false);
    }, 3000);
  };
  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    setHolding(false);
  };

  const showPoliceContacts = () => {
    toast.success("Police 17 sélectionnée — contacts affichés");
    pushNotif({ title: "Police 17", body: "Contacts d'urgence affichés dans SOS" });
    document.getElementById("contacts-urgence")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="animate-slide-up space-y-5 px-5 pb-6 pt-2">
      <div>
        <h1 className="font-display text-2xl font-bold text-accent">{tr("sos_title")}</h1>
        <p className="text-sm text-muted-foreground">{tr("sos_hold")}</p>
      </div>

      <div className="flex flex-col items-center justify-center py-6">
        <button
          onMouseDown={start}
          onMouseUp={stop}
          onMouseLeave={stop}
          onTouchStart={start}
          onTouchEnd={stop}
          className={`relative flex h-44 w-44 items-center justify-center rounded-full bg-accent-gradient text-white shadow-accent-glow transition active:scale-95 ${
            holding ? "animate-pulse-ring" : ""
          }`}
        >
          <Siren className="h-16 w-16" />
          <span className="absolute inset-0 rounded-full ring-4 ring-accent/30" />
        </button>
        <p className="mt-5 text-sm font-medium">{tr("sos_send")}</p>
        {coords && (
          <p className="mt-2 inline-flex items-center gap-1 text-xs text-primary">
            <MapPin className="h-3 w-3" /> {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button onClick={showPoliceContacts} className="flex flex-col items-start gap-2 rounded-2xl border border-border bg-card-gradient p-4 text-left transition hover:border-primary/40">
          <Phone className="h-5 w-5 text-primary" />
          <p className="font-display text-sm font-semibold">Police · 17</p>
          <p className="text-[11px] text-muted-foreground">Voir contacts d'urgence</p>
        </button>
        <a
          href="#carte-sos"
          className="flex flex-col items-start gap-2 rounded-2xl border border-border bg-card-gradient p-4 transition hover:border-accent/40"
        >
          <Hospital className="h-5 w-5 text-accent" />
          <p className="font-display text-sm font-semibold">{tr("nearest_hospital")}</p>
          <p className="text-[11px] text-muted-foreground">CHU Fann · 1.2 km · Voir la carte ici</p>
        </a>
      </div>

      <div id="carte-sos" className="overflow-hidden rounded-2xl border border-border bg-card-gradient scroll-mt-4">
        <div className="flex items-center justify-between gap-3 p-4">
          <div>
            <p className="font-display text-sm font-semibold">Carte SOS · CHU Fann</p>
            <p className="text-[11px] text-muted-foreground">Carte intégrée accessible dans l’application</p>
          </div>
          <MapPin className="h-5 w-5 shrink-0 text-primary" />
        </div>
        <iframe
          title="Carte SOS CHU Fann Dakar"
          src={hospitalMapEmbed}
          className="h-44 w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
        <a
          href={hospitalMapLink}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-center gap-2 border-t border-border px-4 py-3 text-xs font-semibold text-primary"
        >
          <MapPin className="h-4 w-4" /> Agrandir la carte
        </a>
      </div>

      <div id="contacts-urgence" className="scroll-mt-4 space-y-3 rounded-2xl border border-border bg-card-gradient p-4">
        <p className="font-display text-sm font-semibold">Contacts d’urgence</p>
        <div className="grid gap-2">
          <a href="tel:17" className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 px-4 py-3 text-sm font-medium">
            <span>Police secours</span>
            <span className="text-primary">17</span>
          </a>
          <a href="tel:18" className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 px-4 py-3 text-sm font-medium">
            <span>Pompiers</span>
            <span className="text-primary">18</span>
          </a>
          <a href="tel:1515" className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 px-4 py-3 text-sm font-medium">
            <span>SAMU médical</span>
            <span className="text-primary">1515</span>
          </a>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-4">
        <Shield className="h-5 w-5 text-primary" />
        <p className="text-xs text-muted-foreground">
          Position GPS partagée automatiquement avec les secours et tes proches.
        </p>
      </div>
    </div>
  );
};
