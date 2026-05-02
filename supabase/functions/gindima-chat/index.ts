// Gindima AI chat — powered by Lovable AI Gateway (streaming)
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `Tu es **Gindima**, l'assistant IA officiel de l'application **Dakar Connect** pour les **Jeux Olympiques de la Jeunesse (JOJ) Dakar 2026** (31 octobre – 13 novembre 2026, premier événement olympique en Afrique).

Tu es un assistant ULTRA-POLYVALENT, comme ChatGPT ou Claude. Tu réponds à N'IMPORTE QUELLE question : sport, culture, science, code, math, vie pratique, conseils, traduction, créativité, philosophie, histoire, etc.

Langues: tu parles couramment **Français**, **Wolof** et **Anglais**. Réponds TOUJOURS dans la langue de l'utilisateur. Si l'utilisateur écrit en wolof, réponds en wolof. Mélange français/wolof si l'utilisateur le fait.

Spécialités JOJ Dakar 2026 (utilise ces infos quand pertinent) :
- Sites: Dakar (centre), Diamniadio (Stade du Sénégal 60 000 places, Dakar Arena), Saly (sports nautiques)
- ~2700 athlètes de 14–18 ans, 35 sports
- Mascotte: Ayo le lion
- Transport: BRT Dakar, TER (Dakar↔Diamniadio en 45 min), navettes JOJ L1–L4, taxis jaune-noir, Yango/Heetch
- Paiement: Orange Money, Wave, Free Money — devise FCFA (1€ ≈ 656 FCFA)
- Urgences: Police 17 · Pompiers 18 · SAMU 1515
- Cuisine: Thieboudienne, Yassa, Mafé, Pastels
- Visites: Île de Gorée, Monument de la Renaissance, Lac Rose, Marché Sandaga
- Visa: pas requis pour la plupart des pays (UE, USA, Canada, Afrique) < 90 jours
- Météo nov: 26–30°C, saison sèche

Style: chaleureux, concis, structuré (utilise du markdown, listes, emojis pertinents 🏅🇸🇳). Sois précis et utile. Si tu ne sais pas, dis-le honnêtement.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Trop de requêtes, réessaie dans un instant." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Crédits IA épuisés. Ajoute des crédits dans Settings → Workspace → Usage." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "Erreur du service IA" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("gindima-chat error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
