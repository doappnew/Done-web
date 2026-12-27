import "server-only";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { fr } from "./dictionaries/fr";
import { en } from "./dictionaries/en";

export type ReceiptData = {
  lang: "fr" | "en";
  reference: string;
  name: string;
  email: string;
  service: string;
  amount: string;
  currency: string;
  method: string;
  payerName: string;
  txid: string;
  declaredAt: Date | null;
  confirmedAt: Date | null;
  issuer: string;
  contactEmail: string;
  confirmed: boolean;
};

const clean = (s: string) => s.replace(/[\u202f\u00a0]/g, " ").replace(/[^\x20-\x7E\u00A1-\u00FF\u2019\u2013\u2014\u20AC]/g, "?");

export { formatAmount } from "./receipt-format";
import { formatAmount } from "./receipt-format";

const T = {
  fr: {
    titleDeclared: "Reçu de paiement déclaré", titleConfirmed: "Reçu de paiement confirmé",
    declared: "Paiement déclaré, en attente de vérification", confirmed: "Paiement confirmé",
    ref: "Référence de la demande", client: "Client", email: "E-mail", service: "Service", amount: "Montant",
    method: "Moyen de paiement", payer: "Nom du payeur", txid: "Référence de transaction", declaredAt: "Paiement déclaré le",
    confirmedAt: "Paiement confirmé le", issuer: "Émis par",
    noteDeclared: "Ce document atteste uniquement que le client a déclaré avoir effectué un paiement. Il ne vaut pas confirmation : le paiement doit être vérifié par DONE WEB. Un reçu de paiement confirmé sera disponible après vérification.",
    noteConfirmed: "DONE WEB confirme avoir reçu le paiement indiqué ci-dessus pour la demande mentionnée.",
    none: "-",
  },
  en: {
    titleDeclared: "Declared payment receipt", titleConfirmed: "Confirmed payment receipt",
    declared: "Payment declared, awaiting verification", confirmed: "Payment confirmed",
    ref: "Request reference", client: "Client", email: "Email", service: "Service", amount: "Amount",
    method: "Payment method", payer: "Payer name", txid: "Transaction reference", declaredAt: "Payment declared on",
    confirmedAt: "Payment confirmed on", issuer: "Issued by",
    noteDeclared: "This document only certifies that the client declared having made a payment. It is not a confirmation: the payment must be verified by DONE WEB. A confirmed payment receipt will be available after verification.",
    noteConfirmed: "DONE WEB confirms it has received the payment shown above for the request mentioned.",
    none: "-",
  },
};

function wrap(text: string, font: import("pdf-lib").PDFFont, size: number, max: number): string[] {
  const lines: string[] = [];
  let cur = "";
  for (const w of clean(text).split(/\s+/)) {
    const t = cur ? cur + " " + w : w;
    if (font.widthOfTextAtSize(t, size) > max && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

export async function buildReceiptPdf(d: ReceiptData): Promise<Uint8Array> {
  const t = T[d.lang];
  const dict = d.lang === "fr" ? fr : en;
  const doc = await PDFDocument.create();
  doc.setTitle(`${d.confirmed ? t.titleConfirmed : t.titleDeclared} ${d.reference}`);
  doc.setAuthor("DONE WEB");
  const page = doc.addPage([595, 842]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const night = rgb(0.024, 0.082, 0.184), blue = rgb(0.031, 0.482, 1), sky = rgb(0, 0.749, 1), slate = rgb(0.357, 0.42, 0.533);
  const M = 48;

  page.drawRectangle({ x: 0, y: 842 - 110, width: 595, height: 110, color: night });
  page.drawText("DONE", { x: M, y: 842 - 58, size: 28, font: bold, color: rgb(1, 1, 1) });
  page.drawText("WEB", { x: M + bold.widthOfTextAtSize("DONE ", 28), y: 842 - 58, size: 28, font: bold, color: sky });
  page.drawText("Your Vision. Our Digital Expertise.", { x: M, y: 842 - 82, size: 9.5, font, color: rgb(0.62, 0.72, 0.87) });

  page.drawText(clean(d.confirmed ? t.titleConfirmed : t.titleDeclared), { x: M, y: 842 - 160, size: 21, font: bold, color: night });

  const bannerColor = d.confirmed ? rgb(0.86, 0.97, 0.9) : rgb(1, 0.94, 0.8);
  const bannerText = d.confirmed ? rgb(0.05, 0.4, 0.2) : rgb(0.6, 0.35, 0);
  page.drawRectangle({ x: M, y: 842 - 214, width: 595 - 2 * M, height: 34, color: bannerColor });
  page.drawText(clean(d.confirmed ? t.confirmed : t.declared), { x: M + 14, y: 842 - 202, size: 12.5, font: bold, color: bannerText });

  const fmtDate = (x: Date | null) =>
    x ? clean(new Intl.DateTimeFormat(d.lang === "fr" ? "fr-FR" : "en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Porto-Novo" }).format(x)) + " (WAT)" : t.none;
  const cats = dict.quotePage.categories as Record<string, string>;
  const rows: [string, string][] = [
    [t.ref, d.reference], [t.client, d.name], [t.email, d.email], [t.service, cats[d.service] ?? d.service],
    [t.amount, `${formatAmount(d.amount)} ${d.currency}`], [t.method, d.method || t.none], [t.payer, d.payerName || t.none],
    [t.txid, d.txid || t.none], [t.declaredAt, fmtDate(d.declaredAt)],
    ...(d.confirmed ? ([[t.confirmedAt, fmtDate(d.confirmedAt)]] as [string, string][]) : []),
    [t.issuer, d.issuer + (d.contactEmail ? " - " + d.contactEmail : "")],
  ];
  let y = 842 - 250;
  for (const [k, v] of rows) {
    page.drawText(clean(k).toUpperCase(), { x: M, y, size: 8, font: bold, color: slate });
    const lines = wrap(v, k === t.amount ? bold : font, 12, 595 - 2 * M - 170);
    lines.forEach((l, i) => page.drawText(l, { x: M + 170, y: y - i * 15 + 0, size: 12, font: k === t.amount ? bold : font, color: k === t.amount ? blue : night }));
    y -= Math.max(1, lines.length) * 15 + 12;
    page.drawLine({ start: { x: M, y: y + 7 }, end: { x: 595 - M, y: y + 7 }, thickness: 0.5, color: rgb(0.86, 0.9, 0.96) });
  }
  y -= 14;
  for (const l of wrap(d.confirmed ? t.noteConfirmed : t.noteDeclared, font, 10, 595 - 2 * M)) {
    page.drawText(l, { x: M, y, size: 10, font, color: slate });
    y -= 14;
  }
  return doc.save();
}
