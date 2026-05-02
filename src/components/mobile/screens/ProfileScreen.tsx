import { useLang } from "@/i18n/LanguageContext";
import { LANGUAGES } from "@/i18n/translations";
import { LogOut, ChevronRight, Award, Bell, Shield, Edit2, Mail } from "lucide-react";
import { useApp } from "@/state/AppState";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Screen } from "@/types/screen";

export const ProfileScreen = ({ onOpen }: { onOpen?: (s: Screen) => void }) => {
  const { tr, lang, setLang } = useLang();
  const { userName, setUserName, points, notifications, markAllRead } = useApp();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(userName);
  const [showNotifs, setShowNotifs] = useState(false);

  const initials = userName
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");

  const logout = () => {
    localStorage.removeItem("dc_onboarded");
    toast.success("Déconnecté");
    setTimeout(() => location.reload(), 600);
  };

  return (
    <div className="animate-slide-up space-y-5 px-5 pb-6 pt-2">
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-senegal text-2xl font-black text-white">
          {initials}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="font-display text-xl font-bold">{userName}</h1>
            <button onClick={() => setEditing(true)} className="text-muted-foreground hover:text-primary">
              <Edit2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="text-xs text-muted-foreground">{points.toLocaleString()} points</p>
          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-secondary/20 px-2 py-0.5 text-[10px] font-semibold text-secondary">
            <Award className="h-3 w-3" /> Niveau Or
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card-gradient p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {tr("profile_lang")}
        </p>
        <div className="grid grid-cols-3 gap-2">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              onClick={() => {
                setLang(l.code);
                toast.success(`Langue : ${l.label}`);
              }}
              className={`rounded-xl border p-3 text-center transition ${
                lang === l.code
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background hover:border-primary/30"
              }`}
            >
              <p className="text-xl">{l.flag}</p>
              <p className="mt-1 text-[11px] font-semibold">{l.label}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <button
          onClick={() => {
            setShowNotifs(true);
            markAllRead();
          }}
          className="flex w-full items-center gap-3 rounded-xl border border-border bg-card/60 px-4 py-3 text-left transition hover:bg-card"
        >
          <Bell className="h-4 w-4 text-primary" />
          <span className="flex-1 text-sm">Notifications</span>
          {notifications.some((n) => !n.read) && (
            <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-white">
              {notifications.filter((n) => !n.read).length}
            </span>
          )}
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>
        <button
          onClick={() => toast.message("Paramètres de sécurité (démo)")}
          className="flex w-full items-center gap-3 rounded-xl border border-border bg-card/60 px-4 py-3 text-left transition hover:bg-card"
        >
          <Shield className="h-4 w-4 text-primary" />
          <span className="flex-1 text-sm">Sécurité & confidentialité</span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>
        <button
          onClick={() => onOpen?.("contact")}
          className="flex w-full items-center gap-3 rounded-xl border border-border bg-card/60 px-4 py-3 text-left transition hover:bg-card"
        >
          <Mail className="h-4 w-4 text-primary" />
          <span className="flex-1 text-sm">Contact & Inscription</span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>
        <button
          onClick={() => toast.success(`${points.toLocaleString()} pts · Niveau Or`)}
          className="flex w-full items-center gap-3 rounded-xl border border-border bg-card/60 px-4 py-3 text-left transition hover:bg-card"
        >
          <Award className="h-4 w-4 text-primary" />
          <span className="flex-1 text-sm">Mes badges</span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>

      <button
        onClick={logout}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-accent/30 bg-accent/5 py-3 text-sm font-semibold text-accent"
      >
        <LogOut className="h-4 w-4" /> {tr("profile_logout")}
      </button>

      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent className="bg-card">
          <DialogHeader>
            <DialogTitle>Modifier le nom</DialogTitle>
          </DialogHeader>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
          <button
            onClick={() => {
              setUserName(name.trim() || userName);
              setEditing(false);
              toast.success("Nom mis à jour");
            }}
            className="rounded-xl bg-primary-gradient py-3 font-semibold text-primary-foreground"
          >
            Enregistrer
          </button>
        </DialogContent>
      </Dialog>

      <Dialog open={showNotifs} onOpenChange={setShowNotifs}>
        <DialogContent className="bg-card">
          <DialogHeader>
            <DialogTitle>Notifications</DialogTitle>
          </DialogHeader>
          <div className="max-h-80 space-y-2 overflow-y-auto">
            {notifications.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">Aucune notification</p>
            )}
            {notifications.map((n) => (
              <div key={n.id} className="rounded-xl border border-border bg-background p-3">
                <p className="text-sm font-semibold">{n.title}</p>
                <p className="text-xs text-muted-foreground">{n.body}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  {new Date(n.date).toLocaleString("fr-FR")}
                </p>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
