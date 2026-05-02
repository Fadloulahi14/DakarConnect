import { useLang } from "@/i18n/LanguageContext";
import { Bus, MapPin, Search, Clock, X, Navigation } from "lucide-react";
import { useEffect, useState, useMemo } from "react";
import { useApp } from "@/state/AppState";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type Shuttle = {
  line: string;
  to: string;
  from: string;
  min: number;
  status: "on" | "delayed";
  color: string;
  fare: number;
};

const initial: Shuttle[] = [
  { line: "L1", to: "Stade du Sénégal", from: "Place de l'Indépendance", min: 3, status: "on", color: "bg-primary", fare: 500 },
  { line: "L2", to: "Diamniadio Arena", from: "Gare TER", min: 7, status: "on", color: "bg-secondary", fare: 700 },
  { line: "L3", to: "Saly Beach Sports", from: "AIBD Aéroport", min: 12, status: "delayed", color: "bg-accent", fare: 1500 },
  { line: "L4", to: "Dakar Arena", from: "Médina", min: 18, status: "on", color: "bg-primary", fare: 500 },
  { line: "L5", to: "Complexe Olympique", from: "Plateau", min: 22, status: "on", color: "bg-secondary", fare: 600 },
];

export const TransportScreen = () => {
  const { tr } = useLang();
  const { addPoints, bumpChallenge, pay } = useApp();
  const [shuttles, setShuttles] = useState<Shuttle[]>(initial);
  const [bookings, setBookings] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Shuttle | null>(null);
  const [showMap, setShowMap] = useState(false);

  // Live countdown
  useEffect(() => {
    const id = setInterval(() => {
      setShuttles((list) =>
        list.map((s) => ({ ...s, min: s.min <= 1 ? Math.floor(Math.random() * 18) + 5 : s.min - 1 })),
      );
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return shuttles;
    return shuttles.filter(
      (s) =>
        s.line.toLowerCase().includes(q) ||
        s.to.toLowerCase().includes(q) ||
        s.from.toLowerCase().includes(q),
    );
  }, [shuttles, query]);

  const confirmBooking = (free: boolean) => {
    if (!selected) return;
    if (!free) {
      const ok = pay(`Ticket Navette ${selected.line}`, selected.fare, "🎟️");
      if (!ok) return;
    }
    setBookings((b) => [...b, selected.line]);
    addPoints(50, `Navette ${selected.line}`);
    bumpChallenge("visits", 15);
    toast.success(`✅ Navette ${selected.line} réservée vers ${selected.to}`);
    setSelected(null);
  };

  // OSM bbox around Dakar with marker
  const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=-17.55%2C14.65%2C-17.35%2C14.78&layer=mapnik&marker=14.6928%2C-17.4467`;

  return (
    <div className="animate-slide-up space-y-4 px-5 pb-6 pt-2">
      <div>
        <h1 className="font-display text-2xl font-bold">{tr("mod_transport")}</h1>
        <p className="text-sm text-muted-foreground">{tr("transport_title")}</p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher une ligne, un site, un quartier…"
          className="w-full rounded-full border border-border bg-card pl-10 pr-10 py-2.5 text-sm outline-none focus:border-primary"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Map preview (clickable to open full map) */}
      <button
        onClick={() => setShowMap(true)}
        className="relative block h-44 w-full overflow-hidden rounded-2xl border border-border bg-hero text-left"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,hsl(var(--primary)/0.3),transparent_50%),radial-gradient(circle_at_70%_70%,hsl(var(--accent)/0.25),transparent_50%)]" />
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 200" fill="none">
          <path
            d="M 20 160 Q 120 40 200 100 T 380 60"
            stroke="hsl(var(--primary))"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            fill="none"
          />
          <circle cx="20" cy="160" r="6" fill="hsl(var(--secondary))" />
          <circle cx="200" cy="100" r="5" fill="hsl(var(--primary))">
            <animate attributeName="r" values="5;9;5" dur="1.6s" repeatCount="indefinite" />
          </circle>
          <circle cx="380" cy="60" r="6" fill="hsl(var(--accent))" />
        </svg>
        <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-card/80 px-3 py-1.5 text-xs backdrop-blur">
          <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
          GPS · Live
        </div>
        <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">
          <Navigation className="h-3 w-3" /> Ouvrir la carte
        </div>
      </button>

      {/* Shuttle list */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Aucune navette trouvée</p>
        ) : (
          filtered.map((s) => {
            const booked = bookings.includes(s.line);
            return (
              <button
                key={s.line}
                onClick={() => setSelected(s)}
                className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
                  booked
                    ? "border-primary bg-primary/10"
                    : "border-border bg-card-gradient hover:border-primary/40"
                }`}
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${s.color}`}>
                  <Bus className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-display text-sm font-bold">Ligne {s.line}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        s.status === "on" ? "bg-primary/15 text-primary" : "bg-accent/15 text-accent"
                      }`}
                    >
                      {s.status === "on" ? tr("on_time") : tr("delayed")}
                    </span>
                    {booked && (
                      <span className="rounded-full bg-secondary/20 px-2 py-0.5 text-[10px] font-semibold text-secondary">
                        ✓
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3 flex-shrink-0" /> {s.from} → {s.to}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-lg font-bold leading-none">{s.min}</p>
                  <p className="text-[10px] uppercase text-muted-foreground">{tr("min")}</p>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Booking confirmation dialog */}
      <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent className="bg-card">
          <DialogHeader>
            <DialogTitle>Détails de la navette</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-border bg-background p-4">
                <div className="flex items-center gap-3">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${selected.color}`}>
                    <Bus className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="font-display text-base font-bold">Ligne {selected.line}</p>
                    <p className="text-xs text-muted-foreground">
                      {selected.from} → {selected.to}
                    </p>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-1.5 rounded-lg bg-muted/40 p-2">
                    <Clock className="h-3.5 w-3.5 text-primary" />
                    Arrive dans <b>{selected.min} min</b>
                  </div>
                  <div className="flex items-center gap-1.5 rounded-lg bg-muted/40 p-2">
                    💰 Tarif : <b>{selected.fare} F</b>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => confirmBooking(true)}
                  className="rounded-xl border border-border py-3 text-sm font-semibold hover:bg-muted"
                >
                  Réserver gratuit
                </button>
                <button
                  onClick={() => confirmBooking(false)}
                  className="rounded-xl bg-primary-gradient py-3 text-sm font-semibold text-primary-foreground shadow-glow"
                >
                  Payer {selected.fare} F
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Full map dialog (OpenStreetMap, works in iframe) */}
      <Dialog open={showMap} onOpenChange={setShowMap}>
        <DialogContent className="max-w-2xl bg-card p-0">
          <DialogHeader className="px-4 pt-4">
            <DialogTitle>Carte de Dakar · Navettes JOJ</DialogTitle>
          </DialogHeader>
          <div className="aspect-[4/5] w-full overflow-hidden rounded-b-lg">
            <iframe
              title="Carte Dakar"
              src={mapSrc}
              className="h-full w-full border-0"
              loading="lazy"
            />
          </div>
          <div className="px-4 pb-4 text-xs text-muted-foreground">
            🟢 Stade du Sénégal · 🟡 Dakar Arena · 🔴 Saly Beach Sports
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
