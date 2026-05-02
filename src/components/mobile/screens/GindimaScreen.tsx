import { useLang } from "@/i18n/LanguageContext";
import { Send, Mic, Volume2, VolumeX } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Lang } from "@/i18n/translations";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

type Msg = { from: "ai" | "me"; text: string };

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/gindima-chat`;

const greet = (lang: Lang): string =>
  lang === "wo"
    ? "Salaam, maa ngi tudd Gindima ! Mën nga ma laaj lu mu mën a doon — JOJ, Dakar, lekk, kaaraange, tax, xam-xam, kód, mat, jëf-jëf… Naka laa la mën a dimbali ?"
    : lang === "en"
    ? "Hi, I'm Gindima — your AI assistant powered by advanced AI. Ask me ANYTHING: JOJ 2026, Dakar, science, code, math, advice, translation, creativity… I'm here 24/7."
    : "Salut, je suis Gindima ! Ton assistant IA avancé. Pose-moi N'IMPORTE QUELLE question : JOJ 2026, Dakar, science, code, math, conseils, traduction, créativité, philosophie… Je réponds comme ChatGPT, en français, wolof ou anglais.";

// Knowledge base — wide-ranging Q&A
// Real AI streaming via Lovable AI Gateway (edge function)
async function streamChat(
  history: { role: "user" | "assistant"; content: string }[],
  onDelta: (chunk: string) => void,
): Promise<void> {
  const resp = await fetch(CHAT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
    },
    body: JSON.stringify({ messages: history }),
  });

  if (resp.status === 429) throw new Error("RATE_LIMIT");
  if (resp.status === 402) throw new Error("CREDITS");
  if (!resp.ok || !resp.body) throw new Error("AI_ERROR");

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  let done = false;
  while (!done) {
    const { done: d, value } = await reader.read();
    if (d) break;
    buf += decoder.decode(value, { stream: true });
    let i: number;
    while ((i = buf.indexOf("\n")) !== -1) {
      let line = buf.slice(0, i);
      buf = buf.slice(i + 1);
      if (line.endsWith("\r")) line = line.slice(0, -1);
      if (!line.startsWith("data: ")) continue;
      const j = line.slice(6).trim();
      if (j === "[DONE]") { done = true; break; }
      try {
        const p = JSON.parse(j);
        const c = p.choices?.[0]?.delta?.content;
        if (c) onDelta(c);
      } catch {
        buf = line + "\n" + buf;
        break;
      }
    }
  }
}

export const GindimaScreen = () => {
  const { tr, lang } = useLang();
  const [messages, setMessages] = useState<Msg[]>([{ from: "ai", text: greet(lang) }]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const endRef = useRef<HTMLDivElement>(null);
  const recogRef = useRef<any>(null);

  useEffect(() => {
    setMessages([{ from: "ai", text: greet(lang) }]);
  }, [lang]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const speak = (text: string) => {
    if (!voiceOn || typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[🏟️🚌🍽️🚨💳🌍☀️🗣️🎵🏨🛂💱🏅🤖🙏👋🤔]/gu, ""));
    u.lang = lang === "en" ? "en-US" : "fr-FR";
    u.rate = lang === "wo" ? 0.85 : 1;
    window.speechSynthesis.speak(u);
  };

  const toggleMic = () => {
    const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      toast.error("Micro non disponible sur ce navigateur");
      return;
    }
    if (listening) {
      recogRef.current?.stop();
      setListening(false);
      return;
    }
    const r = new SR();
    r.lang = lang === "en" ? "en-US" : "fr-FR";
    r.interimResults = false;
    r.continuous = false;
    r.onresult = (e: any) => {
      const text = e.results[0][0].transcript;
      setInput(text);
      setListening(false);
      setTimeout(() => send(text), 150);
    };
    r.onerror = () => { setListening(false); toast.error("Autorisez l'accès au microphone"); };
    r.onend = () => setListening(false);
    recogRef.current = r;
    setListening(true);
    r.start();
    toast.success(lang === "wo" ? "Wax leen…" : lang === "en" ? "Listening…" : "Je vous écoute…");
  };

  const send = async (text?: string) => {
    const q = (text ?? input).trim();
    if (!q) return;

    const newUser: Msg = { from: "me", text: q };
    const nextMessages = [...messages, newUser];
    setMessages(nextMessages);
    setInput("");
    setTyping(true);

    const history = nextMessages
      .slice(1) // drop initial greet
      .map((m) => ({ role: m.from === "me" ? ("user" as const) : ("assistant" as const), content: m.text }));

    let acc = "";
    let started = false;
    try {
      await streamChat(history, (chunk) => {
        acc += chunk;
        setMessages((prev) => {
          if (!started) {
            started = true;
            setTyping(false);
            return [...prev, { from: "ai", text: acc }];
          }
          const copy = [...prev];
          copy[copy.length - 1] = { from: "ai", text: acc };
          return copy;
        });
      });
      if (acc) speak(acc);
    } catch (e: any) {
      setTyping(false);
      const msg =
        e?.message === "RATE_LIMIT"
          ? lang === "wo" ? "Lu bari laaj. Xaaral tuuti." : lang === "en" ? "Too many requests, try again soon." : "Trop de requêtes, réessaie dans un instant."
          : e?.message === "CREDITS"
          ? lang === "en" ? "AI credits exhausted. Add credits in workspace settings." : "Crédits IA épuisés. Ajoute des crédits."
          : lang === "wo" ? "Am na njuumte. Jéemaatal." : lang === "en" ? "AI error, please retry." : "Erreur IA, réessaie.";
      toast.error(msg);
      setMessages((prev) => [...prev, { from: "ai", text: "⚠️ " + msg }]);
    }
  };

  const suggestions =
    lang === "wo"
      ? ["Fan la match bi am ?", "Lan lay lekk ?", "Visa ?", "Météo Dakar"]
      : lang === "en"
      ? ["Where is the match?", "Best food?", "Visa needed?", "Weather Dakar"]
      : ["Où est le match ?", "Meilleur plat ?", "Visa nécessaire ?", "Météo Dakar", "Apprendre le wolof"];

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-2">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl shadow-glow overflow-hidden">
            <img src="/ia.png" alt="Gindima" className="h-full w-full object-cover" />
          </div>
          <div className="flex-1">
            <h1 className="font-display text-lg font-bold">Gindima</h1>
            <p className="text-[11px] text-primary">
              ● IA · {lang === "wo" ? "Wolof" : lang === "en" ? "English" : "Français"} · 🎙️ Vocal · 24/7
            </p>
          </div>
          <button
            onClick={() => {
              setVoiceOn((v) => !v);
              if (voiceOn) window.speechSynthesis?.cancel();
            }}
            aria-label="toggle voice"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card"
          >
            {voiceOn ? <Volume2 className="h-4 w-4 text-primary" /> : <VolumeX className="h-4 w-4 text-muted-foreground" />}
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${
                m.from === "me"
                  ? "whitespace-pre-wrap rounded-br-md bg-primary-gradient text-primary-foreground"
                  : "rounded-bl-md border border-border bg-card"
              }`}
            >
              {m.from === "me" ? (
                m.text
              ) : (
                <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1.5 prose-ul:my-1.5 prose-ol:my-1.5 prose-headings:mt-2 prose-headings:mb-1 prose-pre:my-2 prose-code:text-primary">
                  <ReactMarkdown>{m.text}</ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-md border border-border bg-card px-3.5 py-2.5">
              <span className="inline-flex gap-1">
                <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:0ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:150ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:300ms]" />
              </span>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="border-t border-border bg-card/80 px-5 py-3 backdrop-blur">
        <div className="mb-2 flex gap-2 overflow-x-auto no-scrollbar">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              className="flex-shrink-0 rounded-full border border-border bg-background px-3 py-1.5 text-xs"
            >
              {s}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder={tr("ask_gindima")}
            className="flex-1 rounded-full border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary"
          />
          <button
            onClick={toggleMic}
            aria-label="micro"
            className={`flex h-10 w-10 items-center justify-center rounded-full border ${
              listening ? "animate-pulse border-destructive bg-destructive/10 text-destructive" : "border-border bg-card text-primary"
            }`}
          >
            <Mic className="h-4 w-4" />
          </button>
          <button
            onClick={() => send()}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-gradient text-white shadow-glow"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
