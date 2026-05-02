import { useState } from "react";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { AppStateProvider } from "@/state/AppState";
import { Screen } from "@/types/screen";
import { StatusBar } from "@/components/mobile/StatusBar";
import { BottomNav } from "@/components/mobile/BottomNav";
import { LanguageOnboarding } from "@/components/mobile/LanguageOnboarding";
import { HomeScreen } from "@/components/mobile/screens/HomeScreen";
import { TransportScreen } from "@/components/mobile/screens/TransportScreen";
import { SosScreen } from "@/components/mobile/screens/SosScreen";
import { PaymentScreen } from "@/components/mobile/screens/PaymentScreen";
import { GindimaScreen } from "@/components/mobile/screens/GindimaScreen";
import { GamificationScreen } from "@/components/mobile/screens/GamificationScreen";
import { BandScreen } from "@/components/mobile/screens/BandScreen";
import { ProfileScreen } from "@/components/mobile/screens/ProfileScreen";
import { ContactScreen } from "@/components/mobile/screens/ContactScreen";

const MobileApp = () => {
  const [onboarded, setOnboarded] = useState(() => localStorage.getItem("dc_onboarded") === "1");
  const [screen, setScreen] = useState<Screen>("home");

  const finishOnboarding = () => {
    localStorage.setItem("dc_onboarded", "1");
    setOnboarded(true);
  };

  if (!onboarded) return <LanguageOnboarding onDone={finishOnboarding} />;

  const isChat = screen === "gindima";

  return (
    <div className="flex min-h-[100dvh] flex-col md:h-[880px]">
      {!isChat && <StatusBar />}
      {isChat && (
        <div className="border-b border-border px-5 py-3">
          <button onClick={() => setScreen("home")} className="text-xs text-muted-foreground">
            ← Accueil
          </button>
        </div>
      )}
      <main className={`flex-1 ${isChat ? "flex flex-col overflow-hidden" : "overflow-y-auto"}`}>
        {screen === "home" && <HomeScreen onOpen={setScreen} />}
        {screen === "transport" && <TransportScreen />}
        {screen === "sos" && <SosScreen />}
        {screen === "payment" && <PaymentScreen />}
        {screen === "gindima" && <GindimaScreen />}
        {screen === "gamification" && <GamificationScreen />}
        {screen === "band" && <BandScreen />}
        {screen === "profile" && <ProfileScreen onOpen={setScreen} />}
        {screen === "contact" && <ContactScreen />}
      </main>
      <div className="relative">
        {screen !== "gindima" && (
          <button
            onClick={() => setScreen("gindima")}
            aria-label="Gindima AI"
            className="absolute -top-14 right-[6%] z-40 flex h-12 w-12 items-center justify-center rounded-full shadow-glow ring-2 ring-background overflow-hidden"
          >
            <img src="/ia.png" alt="Gindima AI" className="h-full w-full object-cover" />
          </button>
        )}
        <BottomNav active={screen} onChange={setScreen} />
      </div>
    </div>
  );
};

const Index = () => {
  return (
    <LanguageProvider>
      <AppStateProvider>
        <div className="min-h-screen bg-gradient-to-b from-background to-[hsl(220_25%_4%)] md:flex md:items-start md:justify-center md:py-10">
          <aside className="hidden w-72 px-8 pt-12 md:block">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">JOJ Dakar 2026</p>
            <h1 className="mt-3 font-display text-3xl font-black leading-tight">
              <span className="text-senegal">Dakar Connect</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              L'app officielle pour vivre les Jeux Olympiques de la Jeunesse à Dakar : transport, sécurité,
              paiement Orange Money, IA Gindima en Wolof, et bracelet Jambar Band.
            </p>
            <div className="mt-6 space-y-2 text-xs text-muted-foreground">
              <p>🇫🇷 Français · 🇸🇳 Wolof · 🇬🇧 English</p>
              <p>📱 Aperçu interactif</p>
            </div>
          </aside>

          <div className="phone-shell">
            <MobileApp />
          </div>
        </div>
      </AppStateProvider>
    </LanguageProvider>
  );
};

export default Index;
