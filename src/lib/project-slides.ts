// Diaporamas des réalisations : une capture d'écran réelle par diapositive, avec un texte de mise en avant.
// Tous les textes reprennent uniquement ce qui est visible dans l'application ou fourni par le propriétaire.
import type { Lang } from "./routes";

export type SlideText = { tag: string; title: string; points: string[] };
export type SlideDef = { src: string; fr: SlideText; en: SlideText };
export type SlideSet = { accent: string; accentRgb: string; slides: SlideDef[] };

const p = (slug: string, n: number) => `/images/projects/${slug}-phone-${n}.webp`;

export const PROJECT_SLIDES: Record<string, SlideSet> = {
  "learning-local": {
    accent: "#FFC446",
    accentRgb: "255,196,70",
    slides: [
      {
        src: p("learning-local", 1),
        fr: { tag: "Accueil", title: "Apprenez tout, pas à pas", points: ["Un enseignant IA", "39 cours", "Paiement unique en Pi"] },
        en: { tag: "Home", title: "Learn everything, step by step", points: ["An AI teacher", "39 courses", "One-time payment in Pi"] },
      },
      {
        src: p("learning-local", 2),
        fr: { tag: "Cours", title: "Des cours pour tous les domaines", points: ["Langues", "Maths et sciences", "Technologie et programmation", "Commerce et finance"] },
        en: { tag: "Courses", title: "Courses for every field", points: ["Languages", "Maths and science", "Technology and programming", "Business and finance"] },
      },
      {
        src: p("learning-local", 3),
        fr: { tag: "Professeur virtuel", title: "Une leçon guidée chaque jour", points: ["Leçon expliquée à voix haute", "Questions et réponses", "Quiz et suivi de progression"] },
        en: { tag: "Virtual teacher", title: "A guided lesson every day", points: ["Lessons explained out loud", "Questions and answers", "Quizzes and progress tracking"] },
      },
    ],
  },
  "bati-market": {
    accent: "#F58C28",
    accentRgb: "245,140,40",
    slides: [
      {
        src: p("bati-market", 1),
        fr: { tag: "Accueil", title: "Tout pour construire. Au même endroit.", points: ["Boutique de matériaux", "Livraison en Côte d'Ivoire", "Paiement en π"] },
        en: { tag: "Home", title: "Everything to build. In one place.", points: ["Materials shop", "Delivery across Côte d'Ivoire", "Payment in π"] },
      },
      {
        src: p("bati-market", 2),
        fr: { tag: "Boutique", title: "Des produits pour votre chantier", points: ["Gros œuvre, menuiserie, plomberie", "Produits populaires", "Devis, paiement en π, travaux planifiés"] },
        en: { tag: "Shop", title: "Products for your site", points: ["Structural work, carpentry, plumbing", "Popular products", "Quote, payment in π, planned works"] },
      },
      {
        src: p("bati-market", 3),
        fr: { tag: "Services", title: "Des services sur devis", points: ["Peinture", "Construction de bâtiments", "Maçonnerie"] },
        en: { tag: "Services", title: "Quote-based services", points: ["Painting", "Building construction", "Masonry"] },
      },
    ],
  },
  donestudio: {
    accent: "#FFB02E",
    accentRgb: "255,176,46",
    slides: [
      {
        src: p("donestudio", 1),
        fr: { tag: "Accueil", title: "Une vidéo pro à partir d'un téléphone", points: ["Démo d'application", "Voix off et sous-titres", "Animations préparées"] },
        en: { tag: "Home", title: "A pro video from just a phone", points: ["App demo video", "Voice-over and subtitles", "Prepared animations"] },
      },
      {
        src: p("donestudio", 2),
        fr: { tag: "Studios", title: "Choisissez le type de vidéo", points: ["Démo d'application", "Vidéo créateur", "Publicité produit"] },
        en: { tag: "Studios", title: "Pick the type of video", points: ["App demo", "Creator video", "Product ad"] },
      },
      {
        src: p("donestudio", 3),
        fr: { tag: "Mes vidéos", title: "Votre vidéo, prête à télécharger", points: ["Lecture dans l'application", "Téléchargement en MP4", "Paysage ou portrait"] },
        en: { tag: "My videos", title: "Your video, ready to download", points: ["Play it in the app", "MP4 download", "Landscape or portrait"] },
      },
    ],
  },
};

export type LocalizedSlideSet = { accent: string; accentRgb: string; slides: (SlideText & { src: string })[] };

export function localizedSlides(key: string, lang: Lang): LocalizedSlideSet | null {
  const set = PROJECT_SLIDES[key];
  if (!set) return null;
  return { accent: set.accent, accentRgb: set.accentRgb, slides: set.slides.map((s) => ({ src: s.src, ...s[lang] })) };
}
