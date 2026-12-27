// Vidéos de présentation des réalisations (enregistrements d'écran réels, 5 à 8 s, sans son).
// Les textes reprennent uniquement ce qui est visible dans l'application ou fourni par le propriétaire.
import type { Lang } from "./routes";

export type VideoText = { tag: string; title: string; points: string[] };
export type VideoDef = { src: string; poster: string; width: number; height: number; accent: string; accentRgb: string; fr: VideoText; en: VideoText };

const def = (k: string, accent: string, accentRgb: string, width: number, height: number, fr: VideoText, en: VideoText): VideoDef => ({
  src: `/videos/projects/${k}.mp4`,
  poster: `/videos/projects/${k}.webp`,
  width, height, accent, accentRgb, fr, en,
});

export const PROJECT_VIDEOS: Record<string, VideoDef> = {
  "learning-local": def("learning-local", "#FFC446", "255,196,70", 432, 800, {"tag": "Application", "title": "Apprenez tout, pas à pas", "points": ["Professeurs virtuels", "Paiement unique en Pi", "Cours dans de nombreux domaines"]}, {"tag": "App", "title": "Learn everything, step by step", "points": ["Virtual teachers", "One-time payment in Pi", "Courses in many fields"]}),
  "orqivana": def("orqivana", "#FFC83D", "255,200,61", 432, 800, {"tag": "Jeu · Quiz", "title": "Le quiz qui fait le tour du monde", "points": ["10 univers de questions", "Défi gratuit chaque jour", "Classement, trophées et badges"]}, {"tag": "Game · Quiz", "title": "The quiz that goes around the world", "points": ["10 question universes", "A free challenge every day", "Leaderboard, trophies and badges"]}),
  "enfants-benis": def("enfants-benis", "#F5B83D", "245,184,61", 432, 800, {"tag": "École connectée", "title": "De la maternelle à la terminale", "points": ["Connexion avec Pi", "Paiement des frais en Pi", "Suivi de la scolarité"]}, {"tag": "Connected school", "title": "From nursery to final year", "points": ["Sign in with Pi", "School fees paid in Pi", "Follow schooling"]}),
  "bati-market": def("bati-market", "#F58C28", "245,140,40", 432, 858, {"tag": "Boutique", "title": "Tout pour construire. Au même endroit.", "points": ["Matériaux et outils", "Livraison en Côte d'Ivoire", "Devis et reçus PDF"]}, {"tag": "Shop", "title": "Everything to build. In one place.", "points": ["Materials and tools", "Delivery across Côte d'Ivoire", "Quotes and PDF receipts"]}),
  "donestudio": def("donestudio", "#FFB02E", "255,176,46", 432, 858, {"tag": "Studio vidéo", "title": "Votre vidéo, créée par l'IA", "points": ["Six studios au choix", "Scénario et voix off par l'IA", "Export MP4"]}, {"tag": "Video studio", "title": "Your video, created by AI", "points": ["Six studios to choose from", "Script and voice-over by AI", "MP4 export"]}),
  "servicesplus": def("servicesplus", "#FFD43B", "255,212,59", 432, 800, {"tag": "Services électriques", "title": "De la demande de devis à la facture", "points": ["Devis détaillé, ligne par ligne", "Paiement en Pi", "Factures PDF"]}, {"tag": "Electrical services", "title": "From quote request to invoice", "points": ["Itemised quote, line by line", "Payment in Pi", "PDF invoices"]}),
  "reveilleur": def("reveilleur", "#FFB02E", "255,176,46", 432, 858, {"tag": "Outil", "title": "Vos applications restent éveillées", "points": ["Réveil automatique", "Suivi du temps de réponse", "Pause et réveil manuel"]}, {"tag": "Tool", "title": "Your apps stay awake", "points": ["Automatic wake-up", "Response time tracking", "Pause and manual wake-up"]}),
};

export type LocalizedVideo = Omit<VideoDef, "fr" | "en"> & VideoText;

export function localizedVideo(key: string, lang: Lang): LocalizedVideo | null {
  const v = PROJECT_VIDEOS[key];
  if (!v) return null;
  const { fr, en, ...rest } = v;
  return { ...rest, ...(lang === "fr" ? fr : en) };
}
