export type Lang = "fr" | "wo" | "en";

export const LANGUAGES: { code: Lang; label: string; flag: string }[] = [
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "wo", label: "Wolof", flag: "🇸🇳" },
  { code: "en", label: "English", flag: "🇬🇧" },
];

type Dict = Record<string, { fr: string; wo: string; en: string }>;

export const t: Dict = {
  // Onboarding / Language
  choose_language: { fr: "Choisis ta langue", wo: "Tannal sa làkk", en: "Choose your language" },
  continue: { fr: "Continuer", wo: "Jëlal", en: "Continue" },

  // Home
  hello: { fr: "Bonjour", wo: "Salaam", en: "Hello" },
  welcome_subtitle: {
    fr: "Bienvenue aux JOJ Dakar 2026",
    wo: "Dalal ak diam ci JOJ Dakar 2026",
    en: "Welcome to Dakar 2026 Youth Olympics",
  },
  quick_actions: { fr: "Accès rapide", wo: "Yoonu gaaw", en: "Quick actions" },
  modules: { fr: "Modules", wo: "Yoon yi", en: "Modules" },
  next_event: { fr: "Prochain événement", wo: "Lu ñëw ci kanam", en: "Next event" },
  view_all: { fr: "Tout voir", wo: "Gis lépp", en: "View all" },

  // Navigation
  nav_home: { fr: "Accueil", wo: "Kër", en: "Home" },
  nav_transport: { fr: "Transport", wo: "Yoon", en: "Transport" },
  nav_sos: { fr: "SOS", wo: "SOS", en: "SOS" },
  nav_pay: { fr: "Payer", wo: "Fey", en: "Pay" },
  nav_profile: { fr: "Profil", wo: "Sama bopp", en: "Profile" },

  // Modules
  mod_transport: { fr: "Transport", wo: "Yoonu yoon", en: "Transport" },
  mod_transport_desc: { fr: "Navettes GPS en temps réel", wo: "Navet yi ci waxtu wi", en: "Real-time shuttle GPS" },
  mod_security: { fr: "Sécurité", wo: "Kaaraange", en: "Safety" },
  mod_security_desc: { fr: "SOS, hôpitaux, alertes", wo: "SOS, lopitaal, yëgle", en: "SOS, hospitals, alerts" },
  mod_payment: { fr: "Paiement", wo: "Pajeman", en: "Payment" },
  mod_payment_desc: { fr: "Orange Money & QR code", wo: "Orange Money ak QR", en: "Orange Money & QR" },
  mod_gindima: { fr: "IA Gindima", wo: "Gindima IA", en: "Gindima AI" },
  mod_gindima_desc: { fr: "Assistant FR / Wolof 24/7", wo: "Ndimbal 24/7", en: "FR / Wolof assistant" },
  mod_game: { fr: "Défis & Récompenses", wo: "Yëkkati & yool", en: "Challenges & Rewards" },
  mod_game_desc: { fr: "Gagne des data et des points", wo: "Jël data ak puwaan", en: "Earn data & points" },
  mod_band: { fr: "Jambar Band", wo: "Jambar Band", en: "Jambar Band" },
  mod_band_desc: { fr: "Bracelet NFC connecté", wo: "Loxoy NFC", en: "Smart NFC wristband" },
  mod_contact: { fr: "Contact", wo: "Kontak", en: "Contact" },
  mod_contact_desc: { fr: "Inscription & support", wo: "Inscription ak ndimbal", en: "Sign up & support" },

  // Transport
  transport_title: { fr: "Navettes en direct", wo: "Navet yi ci waxtu wi", en: "Live shuttles" },
  arriving_in: { fr: "Arrive dans", wo: "Dina ñëw ci", en: "Arriving in" },
  min: { fr: "min", wo: "simili", en: "min" },
  shuttle_to: { fr: "vers", wo: "ba ci", en: "to" },
  on_time: { fr: "À l'heure", wo: "Ci waxtu", en: "On time" },
  delayed: { fr: "Retard", wo: "Yeex", en: "Delayed" },

  // SOS
  sos_title: { fr: "Urgence", wo: "Mussiba", en: "Emergency" },
  sos_hold: { fr: "Maintiens 3s pour alerter", wo: "Téye 3 simili", en: "Hold 3s to alert" },
  sos_send: { fr: "Envoyer ma position", wo: "Yónnee suma bérab", en: "Send my location" },
  nearest_hospital: { fr: "Hôpital le plus proche", wo: "Lopitaal bi gën a jege", en: "Nearest hospital" },

  // Payment
  pay_balance: { fr: "Solde Orange Money", wo: "Xaalis Orange Money", en: "Orange Money balance" },
  pay_scan: { fr: "Scanner un QR", wo: "Skan QR", en: "Scan QR" },
  pay_send: { fr: "Envoyer", wo: "Yónnee", en: "Send" },
  pay_history: { fr: "Historique", wo: "Taariix", en: "History" },

  // Gindima
  gindima_greeting: {
    fr: "Salut, je suis Gindima ! Comment puis-je t'aider ?",
    wo: "Salaam, maa ngi tudd Gindima ! Naka laa la mën a dimbali ?",
    en: "Hi, I'm Gindima! How can I help you?",
  },
  ask_gindima: { fr: "Pose une question…", wo: "Laajal Gindima…", en: "Ask Gindima…" },

  // Gamification
  game_points: { fr: "Points", wo: "Puwaan", en: "Points" },
  game_rank: { fr: "Classement", wo: "Toftal", en: "Rank" },
  game_data_won: { fr: "Data gagnée", wo: "Data yi nga jël", en: "Data earned" },

  // Band
  band_status: { fr: "Bracelet connecté", wo: "Loxo bi jokk na", en: "Wristband connected" },
  band_battery: { fr: "Batterie", wo: "Battri", en: "Battery" },
  band_tap: { fr: "Approche pour payer ou entrer", wo: "Jegeel ngir fey walla dugg", en: "Tap to pay or enter" },

  // Profile
  profile_lang: { fr: "Langue", wo: "Làkk", en: "Language" },
  profile_logout: { fr: "Déconnexion", wo: "Génn", en: "Log out" },
};

export function tr(key: keyof typeof t, lang: Lang) {
  return t[key]?.[lang] ?? t[key]?.fr ?? String(key);
}
