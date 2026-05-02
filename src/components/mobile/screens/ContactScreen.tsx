import { useLang } from "@/i18n/LanguageContext";
import { Mail, Phone, MapPin, Send, User, MessageSquare, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type Mode = "signup" | "contact";

export const ContactScreen = () => {
  const { lang } = useLang();
  const [mode, setMode] = useState<Mode>("signup");
  const [done, setDone] = useState(false);

  // Signup
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Dakar");
  const [interest, setInterest] = useState<string[]>([]);

  // Contact
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const T = {
    fr: {
      title: "Contact & Inscription",
      sub: "Inscris-toi pour recevoir ton bracelet Jambar Band et toutes les infos JOJ Dakar 2026.",
      tabSignup: "S'inscrire",
      tabContact: "Nous écrire",
      name: "Nom complet",
      email: "Email",
      phone: "Téléphone",
      city: "Ville",
      interests: "Centres d'intérêt",
      submit: "Créer mon compte",
      sendMsg: "Envoyer le message",
      subject: "Sujet",
      message: "Ton message",
      success: "Inscription réussie !",
      successDesc: "Bienvenue dans la communauté Dakar Connect 🎉",
      msgSent: "Message envoyé !",
      msgSentDesc: "Notre équipe te répond sous 24h.",
      reset: "Faire une autre demande",
      orgTitle: "Organisé par",
      addr: "Diamniadio, Sénégal",
    },
    en: {
      title: "Contact & Sign-up",
      sub: "Sign up to receive your Jambar Band wristband and JOJ Dakar 2026 updates.",
      tabSignup: "Sign up",
      tabContact: "Contact us",
      name: "Full name",
      email: "Email",
      phone: "Phone",
      city: "City",
      interests: "Interests",
      submit: "Create my account",
      sendMsg: "Send message",
      subject: "Subject",
      message: "Your message",
      success: "Sign-up successful!",
      successDesc: "Welcome to the Dakar Connect community 🎉",
      msgSent: "Message sent!",
      msgSentDesc: "Our team will reply within 24h.",
      reset: "Make another request",
      orgTitle: "Organized by",
      addr: "Diamniadio, Senegal",
    },
    wo: {
      title: "Kontak ak Inscription",
      sub: "Bindal sa bopp ngir am Jambar Band ak xibaar yu JOJ Dakar 2026.",
      tabSignup: "Bindu",
      tabContact: "Bind nu",
      name: "Sa tur",
      email: "Email",
      phone: "Telefon",
      city: "Dëkk",
      interests: "Lu nga bëgg",
      submit: "Sos sama bopp",
      sendMsg: "Yónnee bataaxal bi",
      subject: "Sutura",
      message: "Sa bataaxal",
      success: "Inscription baax na !",
      successDesc: "Dalal ak diam ci Dakar Connect 🎉",
      msgSent: "Bataaxal yónnee !",
      msgSentDesc: "Dees na la tontu ci 24h.",
      reset: "Defar beneen",
      orgTitle: "Lañu ko liggéey",
      addr: "Diamniadio, Senegaal",
    },
  };
  const t = T[lang];

  const interests = ["Football", "Basket", "Athlétisme", "Natation", "Culture", "Tourisme"];

  const submit = () => {
    if (mode === "signup") {
      if (!fullName.trim() || !email.trim() || !phone.trim()) {
        return toast.error("Merci de remplir tous les champs");
      }
      if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error("Email invalide");
      // Save locally
      try {
        const list = JSON.parse(localStorage.getItem("dc_signups") || "[]");
        list.push({ fullName, email, phone, city, interests: interest, date: Date.now() });
        localStorage.setItem("dc_signups", JSON.stringify(list));
      } catch {}
      toast.success(t.success);
    } else {
      if (!subject.trim() || !message.trim()) return toast.error("Sujet et message requis");
      try {
        const list = JSON.parse(localStorage.getItem("dc_messages") || "[]");
        list.push({ subject, message, date: Date.now() });
        localStorage.setItem("dc_messages", JSON.stringify(list));
      } catch {}
      toast.success(t.msgSent);
    }
    setDone(true);
  };

  const reset = () => {
    setDone(false);
    setFullName("");
    setEmail("");
    setPhone("");
    setInterest([]);
    setSubject("");
    setMessage("");
  };

  if (done) {
    return (
      <div className="animate-slide-up flex flex-col items-center justify-center px-5 py-16 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-gradient shadow-glow">
          <CheckCircle2 className="h-10 w-10 text-white" />
        </div>
        <h2 className="mt-5 font-display text-xl font-bold">
          {mode === "signup" ? t.success : t.msgSent}
        </h2>
        <p className="mt-2 max-w-xs text-sm text-muted-foreground">
          {mode === "signup" ? t.successDesc : t.msgSentDesc}
        </p>
        <button
          onClick={reset}
          className="mt-6 rounded-full bg-primary-gradient px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow"
        >
          {t.reset}
        </button>
      </div>
    );
  }

  return (
    <div className="animate-slide-up space-y-5 px-5 pb-6 pt-2">
      <div>
        <h1 className="font-display text-2xl font-bold">{t.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t.sub}</p>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 gap-1 rounded-full border border-border bg-card p-1">
        <button
          onClick={() => setMode("signup")}
          className={`rounded-full py-2 text-xs font-semibold transition ${
            mode === "signup" ? "bg-primary-gradient text-primary-foreground shadow-glow" : "text-muted-foreground"
          }`}
        >
          {t.tabSignup}
        </button>
        <button
          onClick={() => setMode("contact")}
          className={`rounded-full py-2 text-xs font-semibold transition ${
            mode === "contact" ? "bg-primary-gradient text-primary-foreground shadow-glow" : "text-muted-foreground"
          }`}
        >
          {t.tabContact}
        </button>
      </div>

      {mode === "signup" ? (
        <div className="space-y-3">
          <Field icon={<User className="h-4 w-4" />} value={fullName} onChange={setFullName} placeholder={t.name} />
          <Field icon={<Mail className="h-4 w-4" />} value={email} onChange={setEmail} placeholder={t.email} type="email" />
          <Field icon={<Phone className="h-4 w-4" />} value={phone} onChange={setPhone} placeholder="+221 77 000 00 00" />
          <Field icon={<MapPin className="h-4 w-4" />} value={city} onChange={setCity} placeholder={t.city} />

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t.interests}
            </p>
            <div className="flex flex-wrap gap-2">
              {interests.map((i) => {
                const active = interest.includes(i);
                return (
                  <button
                    key={i}
                    onClick={() =>
                      setInterest((arr) => (active ? arr.filter((x) => x !== i) : [...arr, i]))
                    }
                    className={`rounded-full border px-3 py-1.5 text-xs transition ${
                      active
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border bg-background text-muted-foreground"
                    }`}
                  >
                    {i}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <Field icon={<MessageSquare className="h-4 w-4" />} value={subject} onChange={setSubject} placeholder={t.subject} />
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t.message}
            rows={5}
            className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm outline-none focus:border-primary"
          />
        </div>
      )}

      <button
        onClick={submit}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-gradient py-3.5 text-sm font-bold text-primary-foreground shadow-glow"
      >
        <Send className="h-4 w-4" />
        {mode === "signup" ? t.submit : t.sendMsg}
      </button>

      {/* Contact info */}
      <div className="rounded-2xl border border-border bg-card-gradient p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t.orgTitle}
        </p>
        <p className="mt-2 font-display text-sm font-bold">Jambar Tech · COJOJ Dakar 2026</p>
        <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
          <p className="flex items-center gap-2">
            <Mail className="h-3.5 w-3.5 text-primary" /> contact@jambar.tech
          </p>
          <p className="flex items-center gap-2">
            <Phone className="h-3.5 w-3.5 text-primary" /> +221 33 800 26 26
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-primary" /> {t.addr}
          </p>
        </div>
      </div>
    </div>
  );
};

const Field = ({
  icon,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  type?: string;
}) => (
  <label className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 focus-within:border-primary">
    <span className="text-muted-foreground">{icon}</span>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="flex-1 bg-transparent text-sm outline-none"
    />
  </label>
);
