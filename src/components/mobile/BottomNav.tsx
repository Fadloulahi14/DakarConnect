import { Home, Bus, Siren, CreditCard, User } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";
import { cn } from "@/lib/utils";
import { Screen } from "@/types/screen";

const items: { id: Screen; icon: typeof Home; key: any }[] = [
  { id: "home", icon: Home, key: "nav_home" },
  { id: "transport", icon: Bus, key: "nav_transport" },
  { id: "sos", icon: Siren, key: "nav_sos" },
  { id: "payment", icon: CreditCard, key: "nav_pay" },
  { id: "profile", icon: User, key: "nav_profile" },
];

export const BottomNav = ({
  active,
  onChange,
}: {
  active: Screen;
  onChange: (s: Screen) => void;
}) => {
  const { tr } = useLang();
  return (
    <nav className="sticky bottom-0 left-0 right-0 z-30 border-t border-border bg-card/95 backdrop-blur-xl">
      <ul className="grid grid-cols-5">
        {items.map((it) => {
          const Icon = it.icon;
          const isActive = active === it.id;
          const isSos = it.id === "sos";
          return (
            <li key={it.id}>
              <button
                onClick={() => onChange(it.id)}
                className={cn(
                  "flex w-full flex-col items-center justify-center gap-1 px-1 py-2.5 text-[10px] font-medium transition",
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full transition",
                    isSos && "bg-accent-gradient text-white shadow-accent-glow",
                    isActive && !isSos && "bg-primary/15",
                  )}
                >
                  <Icon className={cn("h-5 w-5", isSos && "h-6 w-6")} />
                </span>
                <span>{tr(it.key)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
