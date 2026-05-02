import { useLang } from "@/i18n/LanguageContext";
import { QrCode, Send, History, Wallet, Plus, Camera, ArrowLeft, ScanLine, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/state/AppState";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

type View = "home" | "qr" | "scan";

const FakeQR = ({ size = 220 }: { size?: number }) => (
  <div
    className="grid gap-0.5 bg-white p-3 rounded-2xl"
    style={{ gridTemplateColumns: "repeat(14, 1fr)", width: size, height: size }}
  >
    {Array.from({ length: 14 * 14 }).map((_, i) => {
      const row = Math.floor(i / 14);
      const col = i % 14;
      const corner =
        (row < 4 && col < 4) || (row < 4 && col > 9) || (row > 9 && col < 4);
      const innerCorner =
        (row >= 1 && row <= 2 && col >= 1 && col <= 2) ||
        (row >= 1 && row <= 2 && col >= 11 && col <= 12) ||
        (row >= 11 && row <= 12 && col >= 1 && col <= 2);
      const on = (i * 7 + (i % 5) * 13) % 3 !== 0;
      const black = corner ? !innerCorner : on;
      return <div key={i} className={black ? "bg-black" : "bg-white"} />;
    })}
  </div>
);

export const PaymentScreen = () => {
  const { tr } = useLang();
  const { balance, transactions, pay, topUp } = useApp();
  const userName = "Astou Diop";
  const [view, setView] = useState<View>("home");
  const [dialog, setDialog] = useState<null | "send" | "topup" | "history" | "confirm">(null);
  const [amount, setAmount] = useState("");
  const [recipient, setRecipient] = useState("");
  const [scanned, setScanned] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Caméra réelle pour scanner
  useEffect(() => {
    if (view !== "scan") {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        // Simulation: après 2,5s, "détecte" un QR
        setTimeout(() => {
          if (cancelled) return;
          const merchants = ["Restaurant Le Lagon", "Boutique Sandaga", "Taxi Yango", "Marché HLM"];
          setScanned(merchants[Math.floor(Math.random() * merchants.length)]);
          setDialog("confirm");
        }, 2500);
      } catch (e) {
        toast.error("Impossible d'accéder à la caméra. Autorisez-la dans le navigateur.");
        setView("home");
      }
    })();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [view]);

  const close = () => {
    setDialog(null);
    setAmount("");
    setRecipient("");
  };

  const confirmScan = () => {
    const n = parseInt(amount, 10);
    if (!n || n <= 0) return toast.error("Montant invalide");
    if (pay(`Paiement ${scanned}`, n, "📱")) {
      close();
      setScanned(null);
      setView("home");
    }
  };

  const doSend = () => {
    const n = parseInt(amount, 10);
    if (!n || n <= 0) return toast.error("Montant invalide");
    if (dialog === "send") {
      if (!recipient.trim()) return toast.error("Destinataire requis");
      pay(`Envoi à ${recipient}`, n, "📤") && close();
    } else if (dialog === "topup") {
      topUp(n);
      close();
    }
  };

  // ===== Vue: MON QR =====
  if (view === "qr") {
    return (
      <div className="animate-slide-up flex h-full flex-col px-5 pt-2 pb-6">
        <div className="flex items-center gap-3">
          <button onClick={() => setView("home")} className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h1 className="font-display text-lg font-bold">Mon QR Code</h1>
        </div>

        <div className="mt-5 rounded-3xl bg-gold-gradient p-5 text-secondary-foreground shadow-card-soft">
          <p className="text-xs font-semibold uppercase tracking-wider opacity-80">Recevoir un paiement</p>
          <p className="font-display text-xl font-black">{userName}</p>
          <p className="text-xs opacity-80">**** 7821 · Orange Money</p>
        </div>

        <div className="mt-6 flex flex-1 flex-col items-center justify-center gap-4">
          <div className="rounded-3xl bg-white p-4 shadow-card-soft">
            <FakeQR size={240} />
          </div>
          <p className="text-center text-sm">
            Demande à l'autre personne de scanner ce code <br />
            avec son <b>Dakar Connect</b> ou <b>Wave / Orange Money</b>.
          </p>
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: "Mon QR Dakar Connect", text: `Paye ${userName} sur Dakar Connect` }).catch(() => {});
              } else {
                navigator.clipboard?.writeText(`dakarconnect://pay/${userName}`);
                toast.success("Lien copié");
              }
            }}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm"
          >
            <Share2 className="h-4 w-4" /> Partager mon QR
          </button>
        </div>
      </div>
    );
  }

  // ===== Vue: SCANNER caméra =====
  if (view === "scan") {
    return (
      <div className="animate-slide-up flex h-full flex-col bg-black text-white">
        <div className="flex items-center gap-3 px-5 pt-3">
          <button onClick={() => setView("home")} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 backdrop-blur">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h1 className="font-display text-lg font-bold">Scanner un QR</h1>
        </div>

        <div className="relative mx-5 my-5 flex-1 overflow-hidden rounded-3xl border border-white/10 bg-black">
          <video ref={videoRef} className="h-full w-full object-cover" playsInline muted />
          {/* Cadre de scan */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="relative h-60 w-60">
              <div className="absolute -left-1 -top-1 h-8 w-8 rounded-tl-2xl border-l-4 border-t-4 border-secondary" />
              <div className="absolute -right-1 -top-1 h-8 w-8 rounded-tr-2xl border-r-4 border-t-4 border-secondary" />
              <div className="absolute -bottom-1 -left-1 h-8 w-8 rounded-bl-2xl border-b-4 border-l-4 border-secondary" />
              <div className="absolute -bottom-1 -right-1 h-8 w-8 rounded-br-2xl border-b-4 border-r-4 border-secondary" />
              <div className="absolute inset-x-0 top-1/2 h-0.5 animate-pulse bg-secondary shadow-[0_0_18px_3px_hsl(var(--secondary))]" />
            </div>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 text-xs">
              <ScanLine className="h-3.5 w-3.5 text-secondary" /> Pointez vers un QR Code…
            </span>
          </div>
        </div>

        <Dialog open={dialog === "confirm"} onOpenChange={(v) => !v && close()}>
          <DialogContent className="bg-card text-foreground">
            <DialogHeader>
              <DialogTitle>QR détecté ✓</DialogTitle>
            </DialogHeader>
            <p className="text-sm">
              Marchand : <b>{scanned}</b>
            </p>
            <Input
              type="number"
              placeholder="Montant (FCFA)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <button
              onClick={confirmScan}
              className="rounded-xl bg-primary-gradient py-3 font-semibold text-primary-foreground shadow-glow"
            >
              Payer maintenant
            </button>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // ===== Vue: ACCUEIL paiement =====
  return (
    <div className="animate-slide-up space-y-5 px-5 pb-6 pt-2">
      <div>
        <h1 className="font-display text-2xl font-bold">{tr("mod_payment")}</h1>
        <p className="text-sm text-muted-foreground">Orange Money</p>
      </div>

      <div className="relative overflow-hidden rounded-3xl bg-gold-gradient p-5 text-secondary-foreground shadow-card-soft">
        <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/20 blur-2xl" />
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
          <Wallet className="h-4 w-4" /> {tr("pay_balance")}
        </div>
        <p className="mt-2 font-display text-3xl font-black">{balance.toLocaleString()} FCFA</p>
        <p className="text-xs opacity-80">**** 7821 · Orange Money</p>
        <button
          onClick={() => setDialog("topup")}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-secondary-foreground/10 px-3 py-1.5 text-xs font-semibold backdrop-blur transition hover:bg-secondary-foreground/20"
        >
          <Plus className="h-3.5 w-3.5" /> Recharger
        </button>
      </div>

      {/* Deux gros boutons style Wave : Mon QR + Scanner caméra */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => setView("qr")}
          className="group flex flex-col items-start gap-2 rounded-2xl border border-border bg-card-gradient p-4 text-left transition hover:border-primary/50"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 group-hover:bg-primary/25">
            <QrCode className="h-5 w-5 text-primary" />
          </span>
          <p className="font-display text-sm font-bold">Mon QR Code</p>
          <p className="text-[11px] text-muted-foreground">Faire scanner pour recevoir</p>
        </button>

        <button
          onClick={() => setView("scan")}
          className="group flex flex-col items-start gap-2 rounded-2xl border border-border bg-card-gradient p-4 text-left transition hover:border-primary/50"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary/20 group-hover:bg-secondary/30">
            <Camera className="h-5 w-5 text-secondary-foreground" />
          </span>
          <p className="font-display text-sm font-bold">Scanner avec l'appareil</p>
          <p className="text-[11px] text-muted-foreground">Caméra → payer un QR</p>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={() => setDialog("send")}
          className="flex items-center gap-3 rounded-2xl border border-border bg-card-gradient p-3"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15">
            <Send className="h-5 w-5 text-primary" />
          </span>
          <span className="text-sm font-medium">{tr("pay_send")}</span>
        </button>
        <button
          onClick={() => setDialog("history")}
          className="flex items-center gap-3 rounded-2xl border border-border bg-card-gradient p-3"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15">
            <History className="h-5 w-5 text-primary" />
          </span>
          <span className="text-sm font-medium">{tr("pay_history")}</span>
        </button>
      </div>

      <div>
        <h3 className="mb-2.5 font-display text-sm font-semibold">{tr("pay_history")}</h3>
        <div className="space-y-2">
          {transactions.slice(0, 6).map((t) => (
            <div key={t.id} className="flex items-center gap-3 rounded-xl border border-border bg-card/60 p-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-lg">{t.icon}</span>
              <p className="flex-1 text-sm">{t.name}</p>
              <p className={`font-display text-sm font-bold ${t.amount > 0 ? "text-primary" : "text-foreground"}`}>
                {t.amount > 0 ? "+" : ""}
                {t.amount.toLocaleString()} F
              </p>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={dialog === "send" || dialog === "topup" || dialog === "history"} onOpenChange={(v) => !v && close()}>
        <DialogContent className="bg-card">
          {dialog === "history" ? (
            <>
              <DialogHeader>
                <DialogTitle>Historique complet</DialogTitle>
              </DialogHeader>
              <div className="max-h-80 space-y-2 overflow-y-auto">
                {transactions.map((t) => (
                  <div key={t.id} className="flex items-center gap-3 rounded-xl border border-border bg-background p-3">
                    <span className="text-lg">{t.icon}</span>
                    <div className="flex-1">
                      <p className="text-sm">{t.name}</p>
                      <p className="text-[10px] text-muted-foreground">{new Date(t.date).toLocaleString("fr-FR")}</p>
                    </div>
                    <p className={`text-sm font-bold ${t.amount > 0 ? "text-primary" : ""}`}>
                      {t.amount > 0 ? "+" : ""}
                      {t.amount.toLocaleString()} F
                    </p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>
                  {dialog === "send" && "Envoyer de l'argent"}
                  {dialog === "topup" && "Recharger Orange Money"}
                </DialogTitle>
              </DialogHeader>
              {dialog === "send" && (
                <Input
                  placeholder="Numéro ou contact"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                />
              )}
              <Input
                type="number"
                placeholder="Montant (FCFA)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <button
                onClick={doSend}
                className="rounded-xl bg-primary-gradient py-3 font-semibold text-primary-foreground shadow-glow"
              >
                Confirmer
              </button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
