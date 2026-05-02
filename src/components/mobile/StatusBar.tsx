import { useLang } from "@/i18n/LanguageContext";
import { Bell, MapPin } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useApp } from "@/state/AppState";
import logo from "@/assets/dakar-connect-logo.jpeg";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const StatusBar = () => {
  const { notifications, markAllRead } = useApp();
  const unread = notifications.filter((n) => !n.read).length;
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <div className="flex items-center gap-2">
          <img src={logo} alt="Dakar Connect" className="h-9 w-9 rounded-xl object-cover" />
          <div className="leading-tight">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Dakar Connect</p>
            <p className="flex items-center gap-1 text-xs font-medium">
              <MapPin className="h-3 w-3 text-primary" /> Dakar, SN
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSwitcher compact />
          <button
            onClick={() => {
              setOpen(true);
              markAllRead();
            }}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card/60"
          >
            <Bell className="h-4 w-4" />
            {unread > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-white">
                {unread}
              </span>
            )}
          </button>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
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
    </>
  );
};
