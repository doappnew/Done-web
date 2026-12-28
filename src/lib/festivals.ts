// Calendrier des fêtes : chaque fête s'affiche automatiquement pendant sa période, puis disparaît.
// Fêtes fixes ou calculées (Pâques) : automatiques chaque année.
// Fêtes musulmanes : dates astronomiques prévues (confirmées à l'observation de la lune, ±1 jour) —
// à mettre à jour dans ISLAMIC ci-dessous pour les années suivantes.

export type OrnamentKind = "baubles" | "crescent" | "eggs" | "hearts" | "flowers" | "stars" | "light";
export type FestivalText = { title: string; sub: string; text: string; label?: string };
export type Festival = {
  id: string;
  ornament: OrnamentKind;
  /** couleur principale, couleur claire, composantes RVB de la principale (pour les lueurs) */
  main: string;
  light: string;
  rgb: string;
  stars: string[];
  garland: boolean;
  fr: FestivalText;
  en: FestivalText;
};

const GOLD = { main: "#fbbf24", light: "#fde68a", rgb: "251,191,36" };
const EMERALD = { main: "#34d399", light: "#a7f3d0", rgb: "52,211,153" };
const PINK = { main: "#f472b6", light: "#fbcfe8", rgb: "244,114,182" };
const ROSE = { main: "#fb7185", light: "#fecdd3", rgb: "251,113,133" };
const SKY = { main: "#7dd3fc", light: "#e0f2fe", rgb: "125,211,252" };
const VIOLET = { main: "#c084fc", light: "#e9d5ff", rgb: "192,132,252" };
const FLAME = { main: "#fb923c", light: "#fed7aa", rgb: "251,146,60" };
const BLUE = { main: "#60a5fa", light: "#bfdbfe", rgb: "96,165,250" };

export const FESTIVALS: Record<string, Festival> = {
  noel: {
    id: "noel", ornament: "baubles", ...GOLD, garland: true,
    stars: ["#fde68a", "#ffffff", "#fbbf24", "#bae6fd", "#ffffff"],
    fr: { title: "Joyeux Noël", sub: "& Bonne Année {year}", text: "À tous nos clients et partenaires : une année de réussite, de santé et de beaux projets. Merci pour votre confiance." },
    en: { title: "Merry Christmas", sub: "& Happy New Year {year}", text: "To all our clients and partners: a year of success, good health and great projects. Thank you for your trust." },
  },
  paques: {
    id: "paques", ornament: "eggs", ...PINK, garland: false,
    stars: ["#fbcfe8", "#fde047", "#ffffff", "#bae6fd", "#bbf7d0"],
    fr: { title: "Joyeuses Pâques", sub: "Joie, paix et renouveau", text: "À tous nos clients et partenaires qui célèbrent Pâques : une belle fête en famille. Merci pour votre confiance." },
    en: { title: "Happy Easter", sub: "Joy, peace and renewal", text: "To all our clients and partners celebrating Easter: a lovely time with your loved ones. Thank you for your trust." },
  },
  ascension: {
    id: "ascension", ornament: "light", ...SKY, garland: false,
    stars: ["#e0f2fe", "#ffffff", "#7dd3fc", "#fde68a", "#ffffff"],
    fr: { title: "Bonne fête de l'Ascension", sub: "Paix et sérénité", text: "À tous nos clients et partenaires qui célèbrent l'Ascension : une belle journée de paix et de recueillement." },
    en: { title: "Happy Ascension Day", sub: "Peace and serenity", text: "To all our clients and partners celebrating Ascension Day: a beautiful day of peace and reflection." },
  },
  pentecote: {
    id: "pentecote", ornament: "light", ...FLAME, garland: false,
    stars: ["#fed7aa", "#ffffff", "#fb923c", "#fde68a", "#ffffff"],
    fr: { title: "Bonne fête de Pentecôte", sub: "Joie et partage", text: "À tous nos clients et partenaires qui célèbrent la Pentecôte : une belle fête, pleine de joie et de partage." },
    en: { title: "Happy Pentecost", sub: "Joy and sharing", text: "To all our clients and partners celebrating Pentecost: a happy feast full of joy and sharing." },
  },
  assomption: {
    id: "assomption", ornament: "light", ...SKY, garland: false,
    stars: ["#dbeafe", "#ffffff", "#93c5fd", "#fde68a", "#ffffff"],
    fr: { title: "Bonne fête de l'Assomption", sub: "Paix et bénédictions", text: "À tous nos clients et partenaires qui célèbrent l'Assomption : une belle fête, dans la paix et la joie." },
    en: { title: "Happy Assumption Day", sub: "Peace and blessings", text: "To all our clients and partners celebrating the Assumption: a happy feast in peace and joy." },
  },
  toussaint: {
    id: "toussaint", ornament: "light", ...GOLD, garland: false,
    stars: ["#fde68a", "#ffffff", "#fbbf24", "#e0f2fe", "#ffffff"],
    fr: { title: "Bonne fête de la Toussaint", sub: "Une pensée pour ceux qui nous sont chers", text: "À tous nos clients et partenaires : une journée de recueillement et de paix, avec toute notre amitié." },
    en: { title: "Happy All Saints' Day", sub: "Thinking of those dear to us", text: "To all our clients and partners: a day of reflection and peace, with all our friendship." },
  },
  ramadan: {
    id: "ramadan", ornament: "crescent", ...GOLD, garland: false,
    stars: ["#fde68a", "#ffffff", "#fbbf24", "#a7f3d0", "#ffffff"],
    fr: { title: "Ramadan Moubarak", sub: "Un mois de paix et de partage", text: "À tous nos clients et partenaires musulmans : que ce mois béni vous apporte sérénité, santé et bénédictions." },
    en: { title: "Ramadan Mubarak", sub: "A month of peace and sharing", text: "To all our Muslim clients and partners: may this blessed month bring you serenity, health and blessings." },
  },
  "aid-fitr": {
    id: "aid-fitr", ornament: "crescent", ...EMERALD, garland: false,
    stars: ["#a7f3d0", "#ffffff", "#34d399", "#fde68a", "#ffffff"],
    fr: { title: "Aïd Moubarak", sub: "Bonne fête de l'Aïd el-Fitr (Korité)", text: "À tous nos clients et partenaires musulmans : que cette fête vous apporte joie, paix et bonheur auprès de vos proches." },
    en: { title: "Eid Mubarak", sub: "Happy Eid al-Fitr", text: "To all our Muslim clients and partners: may this celebration bring you joy, peace and happiness with your loved ones." },
  },
  tabaski: {
    id: "tabaski", ornament: "crescent", ...EMERALD, garland: false,
    stars: ["#a7f3d0", "#ffffff", "#34d399", "#fde68a", "#ffffff"],
    fr: { title: "Aïd el-Kébir Moubarak", sub: "Bonne fête de la Tabaski", text: "À tous nos clients et partenaires musulmans : une belle fête de partage, de paix et de générosité." },
    en: { title: "Eid al-Adha Mubarak", sub: "Happy Tabaski", text: "To all our Muslim clients and partners: a blessed celebration of sharing, peace and generosity." },
  },
  valentin: {
    id: "valentin", ornament: "hearts", ...ROSE, garland: false,
    stars: ["#fecdd3", "#ffffff", "#fb7185", "#fde68a", "#ffffff"],
    fr: { title: "Joyeuse Saint-Valentin", sub: "Merci à ceux qui nous font confiance", text: "À tous nos clients et partenaires : une journée d'amitié et de belles attentions. Merci pour votre confiance." },
    en: { title: "Happy Valentine's Day", sub: "Thank you to those who trust us", text: "To all our clients and partners: a day of friendship and kind thoughts. Thank you for your trust." },
  },
  femmes: {
    id: "femmes", ornament: "flowers", ...VIOLET, garland: false,
    stars: ["#e9d5ff", "#ffffff", "#c084fc", "#fbcfe8", "#ffffff"],
    fr: { title: "Bonne Journée des femmes", sub: "Toute notre admiration", text: "Aux femmes entrepreneures, clientes et partenaires de DONEVA WEB : merci pour votre énergie et votre confiance." },
    en: { title: "Happy Women's Day", sub: "With all our admiration", text: "To the women entrepreneurs, clients and partners of DONEVA WEB: thank you for your energy and your trust." },
  },
  meres: {
    id: "meres", ornament: "flowers", ...PINK, garland: false,
    stars: ["#fbcfe8", "#ffffff", "#f472b6", "#fde68a", "#ffffff"],
    fr: { title: "Bonne fête des mères", sub: "Merci à toutes les mamans", text: "Une belle journée à toutes les mamans, et à tous ceux qui les entourent. Avec toute notre affection." },
    en: { title: "Happy Mother's Day", sub: "Thank you to all the mothers", text: "A lovely day to all mothers, and to all those around them. With all our affection." },
  },
  peres: {
    id: "peres", ornament: "stars", ...BLUE, garland: false,
    stars: ["#bfdbfe", "#ffffff", "#60a5fa", "#fde68a", "#ffffff"],
    fr: { title: "Bonne fête des pères", sub: "Merci à tous les papas", text: "Une belle journée à tous les papas, avec tout notre respect et notre amitié." },
    en: { title: "Happy Father's Day", sub: "Thank you to all the fathers", text: "A lovely day to all fathers, with all our respect and friendship." },
  },
};

type Win = { id: string; from: Date; to: Date };
const D = (y: number, m: number, d: number) => new Date(y, m - 1, d);
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** Dimanche de Pâques (calendrier grégorien). */
export function easterSunday(y: number): Date {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return D(y, month, day);
}

/** Dates prévues (±1 jour selon l'observation de la lune) : [début, fin] affichés. À compléter chaque année. */
const ISLAMIC: Record<number, { ramadan: [number, number, number, number]; fitr: [number, number, number, number]; adha: [number, number, number, number] }> = {
  // [mois début, jour début, mois fin, jour fin]
  2027: { ramadan: [2, 7, 2, 10], fitr: [3, 8, 3, 11], adha: [5, 15, 5, 18] },
  2028: { ramadan: [1, 27, 1, 30], fitr: [2, 25, 2, 28], adha: [5, 4, 5, 7] },
};

function nthSunday(y: number, month: number, n: number): Date {
  const first = D(y, month, 1);
  return addDays(first, ((7 - first.getDay()) % 7) + 7 * (n - 1));
}
function lastSunday(y: number, month: number): Date {
  const last = D(y, month + 1, 0);
  return addDays(last, -last.getDay());
}

function windows(y: number): Win[] {
  const w: Win[] = [];
  const easter = easterSunday(y);
  w.push({ id: "paques", from: addDays(easter, -2), to: addDays(easter, 1) });
  w.push({ id: "ascension", from: addDays(easter, 38), to: addDays(easter, 39) });
  const pentecost = addDays(easter, 49);
  w.push({ id: "pentecote", from: addDays(easter, 48), to: addDays(easter, 50) });
  w.push({ id: "assomption", from: D(y, 8, 13), to: D(y, 8, 15) });
  w.push({ id: "toussaint", from: D(y, 10, 30), to: D(y, 11, 2) });
  w.push({ id: "valentin", from: D(y, 2, 12), to: D(y, 2, 14) });
  w.push({ id: "femmes", from: D(y, 3, 6), to: D(y, 3, 8) });
  // Fête des mères (Bénin) : dernier dimanche de mai, ou premier dimanche de juin si c'est la Pentecôte.
  let mothers = lastSunday(y, 5);
  if (mothers.getTime() === pentecost.getTime()) mothers = nthSunday(y, 6, 1);
  w.push({ id: "meres", from: addDays(mothers, -4), to: mothers });
  const fathers = nthSunday(y, 6, 3);
  w.push({ id: "peres", from: addDays(fathers, -4), to: fathers });
  const isl = ISLAMIC[y];
  if (isl) {
    w.push({ id: "ramadan", from: D(y, isl.ramadan[0], isl.ramadan[1]), to: D(y, isl.ramadan[2], isl.ramadan[3]) });
    w.push({ id: "aid-fitr", from: D(y, isl.fitr[0], isl.fitr[1]), to: D(y, isl.fitr[2], isl.fitr[3]) });
    w.push({ id: "tabaski", from: D(y, isl.adha[0], isl.adha[1]), to: D(y, isl.adha[2], isl.adha[3]) });
  }
  // Noël et Nouvel An : du 15 décembre au 10 janvier.
  w.push({ id: "noel", from: D(y, 12, 15), to: D(y + 1, 1, 10) });
  w.push({ id: "noel", from: D(y - 1, 12, 15), to: D(y, 1, 10) });
  return w;
}

/** Fête à afficher à cette date (null si aucune). Si plusieurs fêtes se chevauchent, elles alternent d'un jour à l'autre. */
export function activeFestival(now: Date): { festival: Festival; year: number } | null {
  const day = D(now.getFullYear(), now.getMonth() + 1, now.getDate()).getTime();
  const hits = windows(now.getFullYear()).filter((w) => day >= w.from.getTime() && day <= w.to.getTime());
  if (!hits.length) return null;
  const pick = hits[Math.floor(day / 86400000) % hits.length];
  return { festival: FESTIVALS[pick.id], year: now.getMonth() >= 10 ? now.getFullYear() + 1 : now.getFullYear() };
}
