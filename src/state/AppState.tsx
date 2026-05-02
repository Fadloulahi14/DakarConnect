import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { toast } from "sonner";

export type Transaction = {
  id: string;
  name: string;
  amount: number;
  icon: string;
  date: number;
};

export type Notification = {
  id: string;
  title: string;
  body: string;
  date: number;
  read: boolean;
};

type AppCtx = {
  // Wallet
  balance: number;
  transactions: Transaction[];
  pay: (name: string, amount: number, icon?: string) => boolean;
  topUp: (amount: number) => void;
  // Gamification
  points: number;
  dataMb: number;
  addPoints: (n: number, reason?: string) => void;
  challenges: { id: string; name: string; progress: number; reward: string; icon: string }[];
  bumpChallenge: (id: string, delta: number) => void;
  // Band
  bandConnected: boolean;
  bandBattery: number;
  toggleBand: () => void;
  // Notifications
  notifications: Notification[];
  pushNotif: (n: Omit<Notification, "id" | "date" | "read">) => void;
  markAllRead: () => void;
  // Profile
  userName: string;
  setUserName: (n: string) => void;
};

const Ctx = createContext<AppCtx | null>(null);

const STORAGE_KEY = "dc_state_v1";

type Persisted = Pick<
  AppCtx,
  "balance" | "transactions" | "points" | "dataMb" | "challenges" | "bandConnected" | "bandBattery" | "notifications" | "userName"
>;

const initialChallenges = [
  { id: "steps", name: "10 000 pas aujourd'hui", progress: 72, reward: "500 MB", icon: "👟" },
  { id: "streak", name: "5 jours d'affilée", progress: 60, reward: "1 GB", icon: "🔥" },
  { id: "visits", name: "Visiter 3 sites JOJ", progress: 33, reward: "Badge or", icon: "🏆" },
];

const defaultState: Persisted = {
  balance: 42350,
  transactions: [
    { id: "t1", name: "Recharge Orange Money", amount: 25000, icon: "💳", date: Date.now() - 86400000 },
    { id: "t2", name: "Ticket — Match Football", amount: -2500, icon: "🎟️", date: Date.now() - 7200000 },
    { id: "t3", name: "Restaurant Le Lagon", amount: -8400, icon: "🍽️", date: Date.now() - 3600000 },
  ],
  points: 3940,
  dataMb: 2560,
  challenges: initialChallenges,
  bandConnected: true,
  bandBattery: 82,
  notifications: [
    { id: "n1", title: "Bienvenue !", body: "Découvre les 6 modules de Dakar Connect.", date: Date.now() - 60000, read: false },
  ],
  userName: "Aminata T.",
};

export const AppStateProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<Persisted>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return { ...defaultState, ...JSON.parse(raw) };
    } catch {}
    return defaultState;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const pushNotif: AppCtx["pushNotif"] = (n) => {
    setState((s) => ({
      ...s,
      notifications: [
        { ...n, id: crypto.randomUUID(), date: Date.now(), read: false },
        ...s.notifications,
      ].slice(0, 30),
    }));
  };

  const value = useMemo<AppCtx>(
    () => ({
      balance: state.balance,
      transactions: state.transactions,
      points: state.points,
      dataMb: state.dataMb,
      challenges: state.challenges,
      bandConnected: state.bandConnected,
      bandBattery: state.bandBattery,
      notifications: state.notifications,
      userName: state.userName,
      setUserName: (n) => setState((s) => ({ ...s, userName: n })),
      pay: (name, amount, icon = "💸") => {
        if (state.balance < amount) {
          toast.error("Solde insuffisant");
          return false;
        }
        setState((s) => ({
          ...s,
          balance: s.balance - amount,
          transactions: [
            { id: crypto.randomUUID(), name, amount: -amount, icon, date: Date.now() },
            ...s.transactions,
          ].slice(0, 50),
          points: s.points + Math.floor(amount / 100),
        }));
        toast.success(`Paiement de ${amount.toLocaleString()} F effectué`);
        pushNotif({ title: "Paiement réussi", body: `${name} · ${amount.toLocaleString()} FCFA` });
        return true;
      },
      topUp: (amount) => {
        setState((s) => ({
          ...s,
          balance: s.balance + amount,
          transactions: [
            { id: crypto.randomUUID(), name: "Recharge Orange Money", amount, icon: "💳", date: Date.now() },
            ...s.transactions,
          ].slice(0, 50),
        }));
        toast.success(`+${amount.toLocaleString()} FCFA crédités`);
      },
      addPoints: (n, reason) => {
        setState((s) => ({ ...s, points: s.points + n, dataMb: s.dataMb + Math.floor(n / 4) }));
        if (reason) toast.success(`+${n} pts · ${reason}`);
      },
      bumpChallenge: (id, delta) => {
        setState((s) => {
          let earned = false;
          const challenges = s.challenges.map((c) => {
            if (c.id !== id) return c;
            const np = Math.min(100, c.progress + delta);
            if (np >= 100 && c.progress < 100) earned = true;
            return { ...c, progress: np };
          });
          return {
            ...s,
            challenges,
            points: earned ? s.points + 200 : s.points,
            dataMb: earned ? s.dataMb + 500 : s.dataMb,
          };
        });
      },
      toggleBand: () => {
        setState((s) => ({ ...s, bandConnected: !s.bandConnected }));
        toast.message(state.bandConnected ? "Bracelet déconnecté" : "Bracelet connecté");
      },
      pushNotif,
      markAllRead: () => setState((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
    }),
    [state],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useApp = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used within AppStateProvider");
  return v;
};
