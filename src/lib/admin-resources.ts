// Définition des ressources éditables (champs de formulaire ET validation serveur).
export type FieldType = "text" | "textarea" | "select" | "checkbox" | "number" | "list" | "image" | "url";
export type Field = {
  key: string;
  label: string;
  type: FieldType;
  group?: string;
  options?: { value: string; label: string }[];
  help?: string;
  max?: number;
};

const SERVICE_ILL = ["web", "app", "ai", "web3", "design", "maintenance"].map((v) => ({ value: v, label: v }));
const PROJECT_ILL = ["learning-local", "bati-market", "donestudio", "orqivana", "enfants-benis", "servicesplus", "reveilleur"].map((v) => ({ value: v, label: v }));

const langFields = (lang: "fr" | "en", defs: [string, string, FieldType][]): Field[] =>
  defs.map(([k, label, type]) => ({ key: `${lang}_${k}`, label: `${label} (${lang.toUpperCase()})`, type, group: lang === "fr" ? "Français" : "English" }));

export type ResourceDef = {
  table: string;
  singular: string;
  plural: string;
  plain: string[]; // colonnes simples
  jsonKeys: string[]; // clés des objets fr/en
  listKeys: string[]; // clés (plain ou json) de type liste
  fields: Field[];
  titleKey: string;
};

export const RESOURCES: Record<string, ResourceDef> = {
  projects: {
    table: "projects",
    singular: "le projet",
    plural: "Réalisations",
    plain: ["slug", "name", "position", "published", "status", "url", "illustration", "image_file_id", "tech"],
    jsonKeys: ["domain", "summary", "description", "problem", "features"],
    listKeys: ["tech", "features"],
    titleKey: "name",
    fields: [
      { key: "name", label: "Nom du projet", type: "text", group: "Général", max: 120 },
      { key: "published", label: "Publié sur le site", type: "checkbox", group: "Général" },
      {
        key: "status", label: "État réel du projet", type: "select", group: "Général",
        options: [{ value: "finished", label: "Terminé (opérationnel)" }, { value: "in_development", label: "En développement" }, { value: "prototype", label: "Prototype" }],
        help: "Ne choisissez « Terminé » que si le projet est réellement opérationnel.",
      },
      { key: "url", label: "Adresse du projet (si disponible)", type: "url", group: "Général", help: "https://… — le bouton « Visiter » n'apparaît que si renseignée." },
      { key: "tech", label: "Technologies confirmées (une par ligne)", type: "list", group: "Général" },
      { key: "position", label: "Ordre d'affichage", type: "number", group: "Général" },
      { key: "illustration", label: "Illustration de marque (si pas d'image)", type: "select", options: PROJECT_ILL, group: "Image" },
      { key: "image_file_id", label: "Capture d'écran / image (PNG, JPG, WebP)", type: "image", group: "Image" },
      ...langFields("fr", [["domain", "Domaine", "text"], ["summary", "Résumé court", "textarea"], ["description", "Description", "textarea"], ["problem", "Besoin auquel il répond", "textarea"], ["features", "Fonctionnalités (une par ligne)", "list"]]),
      ...langFields("en", [["domain", "Domain", "text"], ["summary", "Short summary", "textarea"], ["description", "Description", "textarea"], ["problem", "Need it addresses", "textarea"], ["features", "Features (one per line)", "list"]]),
    ],
  },
  services: {
    table: "services",
    singular: "la prestation",
    plural: "Prestations",
    plain: ["slug", "position", "active", "illustration", "image_file_id"],
    jsonKeys: ["title", "summary", "description", "benefits", "features"],
    listKeys: ["benefits", "features"],
    titleKey: "fr_title",
    fields: [
      { key: "active", label: "Activée (visible sur le site)", type: "checkbox", group: "Général" },
      { key: "position", label: "Ordre d'affichage", type: "number", group: "Général" },
      { key: "illustration", label: "Illustration de marque", type: "select", options: SERVICE_ILL, group: "Image" },
      { key: "image_file_id", label: "Image personnalisée (remplace l'illustration)", type: "image", group: "Image" },
      ...langFields("fr", [["title", "Titre", "text"], ["summary", "Résumé court", "text"], ["description", "Description", "textarea"], ["benefits", "Bénéfices (un par ligne)", "list"], ["features", "Prestations détaillées (une par ligne)", "list"]]),
      ...langFields("en", [["title", "Title", "text"], ["summary", "Short summary", "text"], ["description", "Description", "textarea"], ["benefits", "Benefits (one per line)", "list"], ["features", "Detailed services (one per line)", "list"]]),
    ],
  },
  testimonials: {
    table: "testimonials",
    singular: "l'avis",
    plural: "Avis clients",
    plain: ["author", "role", "company", "quote_fr", "quote_en", "verified", "published", "position"],
    jsonKeys: [],
    listKeys: [],
    titleKey: "author",
    fields: [
      { key: "author", label: "Nom du client", type: "text", group: "Général", max: 120 },
      { key: "role", label: "Fonction", type: "text", group: "Général", max: 120 },
      { key: "company", label: "Entreprise", type: "text", group: "Général", max: 120 },
      { key: "verified", label: "Avis authentique et vérifié (autorisation du client obtenue)", type: "checkbox", group: "Publication" },
      { key: "published", label: "Publié sur le site", type: "checkbox", group: "Publication", help: "Un avis n'apparaît que s'il est à la fois vérifié ET publié." },
      { key: "position", label: "Ordre d'affichage", type: "number", group: "Publication" },
      { key: "quote_fr", label: "Témoignage (FR)", type: "textarea", group: "Texte" },
      { key: "quote_en", label: "Testimonial (EN)", type: "textarea", group: "Texte" },
    ],
  },
};

export const REQUEST_STATUSES: { value: string; label: string; color: string }[] = [
  { value: "new", label: "Nouvelle demande", color: "bg-sky-100 text-sky-800" },
  { value: "to_review", label: "À étudier", color: "bg-amber-100 text-amber-800" },
  { value: "quote_sent", label: "Devis envoyé", color: "bg-indigo-100 text-indigo-800" },
  { value: "negotiating", label: "En négociation", color: "bg-purple-100 text-purple-800" },
  { value: "accepted", label: "Projet accepté", color: "bg-emerald-100 text-emerald-800" },
  { value: "in_progress", label: "En cours", color: "bg-blue-100 text-blue-800" },
  { value: "done", label: "Terminé", color: "bg-green-100 text-green-800" },
  { value: "refused", label: "Refusé", color: "bg-slate-200 text-slate-700" },
];
