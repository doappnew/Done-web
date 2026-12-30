import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import { formatAmount } from "./receipt-format";

export type ManualReceipt = {
  number: string; projectRef: string; clientName: string; clientPhone: string; clientEmail: string;
  description: string; currency: string; total: number; priorPaid: number; paid: number;
  method: string; txRef: string; paidOn: string; notes: string; lang: "fr" | "en"; issuedAt: Date;
  issuer: string; contactEmail: string; contactPhone: string; site: string;
};

const clean = (s: string) => s.replace(/[\u202f\u00a0]/g, " ").replace(/[^\x20-\x7E\u00A1-\u00FF\u2019\u2013\u2014\u20AC]/g, "?");

const T = {
  fr: {
    title: "REÇU DE PAIEMENT", no: "N°", date: "Date d'émission", client: "Client", name: "Nom", project: "Projet", projectNo: "N° du projet / de la demande",
    phone: "Téléphone", email: "E-mail", desc: "Désignation", amount: "Montant",
    total: "Montant total du projet", prior: "Déjà versé précédemment", paid: "Montant versé ce jour", cumul: "Total versé à ce jour", rest: "RESTE À PAYER",
    method: "Mode de paiement", tx: "Référence de transaction", paidOn: "Date du paiement", notes: "Observations",
    full: "PAYÉ INTÉGRALEMENT", part: "PAIEMENT PARTIEL", issuedBy: "Émis par", sign: "Signature et cachet",
    thanks: "Merci pour votre confiance.", legal: "DONEVA WEB confirme avoir reçu le montant indiqué ci-dessus « versé ce jour » pour le projet mentionné.",
    paidDoc: "Ce reçu atteste le paiement intégral du projet.", none: "-",
  },
  en: {
    title: "PAYMENT RECEIPT", no: "No.", date: "Issue date", client: "Client", name: "Name", project: "Project", projectNo: "Project / request number",
    phone: "Phone", email: "Email", desc: "Description", amount: "Amount",
    total: "Total project amount", prior: "Previously paid", paid: "Amount paid today", cumul: "Total paid to date", rest: "BALANCE DUE",
    method: "Payment method", tx: "Transaction reference", paidOn: "Payment date", notes: "Notes",
    full: "PAID IN FULL", part: "PARTIAL PAYMENT", issuedBy: "Issued by", sign: "Signature and stamp",
    thanks: "Thank you for your trust.", legal: "DONEVA WEB confirms it has received the amount shown above as “paid today” for the project mentioned.",
    paidDoc: "This receipt certifies full payment of the project.", none: "-",
  },
};

function wrap(text: string, font: PDFFont, size: number, max: number): string[] {
  const lines: string[] = [];
  for (const para of clean(text).split(/\n/)) {
    let cur = "";
    for (const w of para.split(/\s+/).filter(Boolean)) {
      const t = cur ? cur + " " + w : w;
      if (font.widthOfTextAtSize(t, size) > max && cur) { lines.push(cur); cur = w; } else cur = t;
    }
    lines.push(cur);
  }
  return lines;
}

export const receiptRemaining = (r: { total: number; priorPaid: number; paid: number }) => Math.max(0, r.total - r.priorPaid - r.paid);

export async function buildManualReceiptPdf(d: ManualReceipt): Promise<Uint8Array> {
  const t = T[d.lang];
  const doc = await PDFDocument.create();
  doc.setTitle(`${t.title} ${d.number}`);
  doc.setAuthor("DONEVA WEB");
  const page = doc.addPage([595, 842]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const night = rgb(0.024, 0.082, 0.184), blue = rgb(0.031, 0.482, 1), sky = rgb(0, 0.749, 1), slate = rgb(0.357, 0.42, 0.533);
  const line = rgb(0.86, 0.9, 0.96), pale = rgb(0.95, 0.97, 1), white = rgb(1, 1, 1);
  const W = 595, M = 44, R = W - M;
  const locale = d.lang === "fr" ? "fr-FR" : "en-GB";
  const money = (n: number) => `${formatAmount(n)} ${d.currency}`;
  const right = (txt: string, x: number, y: number, size: number, f: PDFFont, color = night) =>
    page.drawText(clean(txt), { x: x - f.widthOfTextAtSize(clean(txt), size), y, size, font: f, color });

  // En-tête de marque
  page.drawRectangle({ x: 0, y: 842 - 112, width: W, height: 112, color: night });
  page.drawRectangle({ x: 0, y: 842 - 116, width: W, height: 4, color: sky });
  page.drawText("DONEVA", { x: M, y: 842 - 60, size: 28, font: bold, color: white });
  page.drawText("WEB", { x: M + bold.widthOfTextAtSize("DONEVA ", 28), y: 842 - 60, size: 28, font: bold, color: sky });
  page.drawText("Your Vision. Our Digital Expertise.", { x: M, y: 842 - 82, size: 9.5, font, color: rgb(0.62, 0.72, 0.87) });
  right(t.title, R, 842 - 52, 19, bold, white);
  right(`${t.no} ${d.number}`, R, 842 - 74, 12, bold, sky);
  right(`${t.date} : ${new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "Africa/Porto-Novo" }).format(d.issuedAt)}`, R, 842 - 92, 9.5, font, rgb(0.62, 0.72, 0.87));

  const rest = receiptRemaining(d);
  const settled = rest <= 0;
  // Bandeau de statut
  let y = 842 - 150;
  page.drawRectangle({ x: M, y: y - 8, width: R - M, height: 30, color: settled ? rgb(0.86, 0.97, 0.9) : rgb(1, 0.94, 0.8) });
  page.drawText(clean(settled ? t.full : t.part), { x: M + 14, y: y + 2, size: 12.5, font: bold, color: settled ? rgb(0.05, 0.4, 0.2) : rgb(0.6, 0.35, 0) });
  right(money(d.paid), R - 14, y + 2, 12.5, bold, settled ? rgb(0.05, 0.4, 0.2) : rgb(0.6, 0.35, 0));

  // Client / projet
  y -= 40;
  const colW = (R - M - 16) / 2;
  const block = (x: number, title: string, rows: [string, string][]) => {
    const h = 38 + rows.reduce((acc, [, v]) => acc + 12 + wrap(v || t.none, font, 10.5, colW - 28).length * 14 + 4, 0) + 6;
    page.drawRectangle({ x, y: y - h, width: colW, height: h, color: pale });
    page.drawRectangle({ x, y: y - h, width: 3, height: h, color: blue });
    page.drawText(clean(title).toUpperCase(), { x: x + 14, y: y - 20, size: 9, font: bold, color: blue });
    let yy = y - 38;
    for (const [k, v] of rows) {
      page.drawText(clean(k), { x: x + 14, y: yy, size: 7.5, font: bold, color: slate });
      yy -= 12;
      for (const l of wrap(v || t.none, font, 10.5, colW - 28)) { page.drawText(l, { x: x + 14, y: yy, size: 10.5, font, color: night }); yy -= 14; }
      yy -= 4;
    }
    return h;
  };
  const h1 = block(M, t.client, [[t.name, d.clientName], [t.phone, d.clientPhone], [t.email, d.clientEmail]]);
  const h2 = block(M + colW + 16, t.project, [[t.projectNo, d.projectRef], [t.desc, d.description]]);
  y -= Math.max(h1, h2) + 26;

  // Tableau des montants
  page.drawRectangle({ x: M, y: y - 6, width: R - M, height: 26, color: night });
  page.drawText(clean(t.desc).toUpperCase(), { x: M + 14, y: y + 3, size: 9, font: bold, color: white });
  right(t.amount.toUpperCase(), R - 14, y + 3, 9, bold, white);
  y -= 6;
  const rowsAmt: [string, string, boolean][] = [[t.total, money(d.total), false]];
  if (d.priorPaid > 0) rowsAmt.push([t.prior, money(d.priorPaid), false]);
  rowsAmt.push([t.paid, money(d.paid), true]);
  if (d.priorPaid > 0) rowsAmt.push([t.cumul, money(d.priorPaid + d.paid), false]);
  for (const [k, v, hi] of rowsAmt) {
    y -= 28;
    if (hi) page.drawRectangle({ x: M, y: y - 8, width: R - M, height: 28, color: pale });
    page.drawText(clean(k), { x: M + 14, y, size: 11.5, font: hi ? bold : font, color: night });
    right(v, R - 14, y, 11.5, bold, hi ? blue : night);
    page.drawLine({ start: { x: M, y: y - 9 }, end: { x: R, y: y - 9 }, thickness: 0.5, color: line });
  }
  y -= 44;
  page.drawRectangle({ x: M, y: y - 10, width: R - M, height: 38, color: settled ? rgb(0.05, 0.4, 0.2) : night });
  page.drawText(clean(t.rest), { x: M + 14, y: y + 3, size: 13, font: bold, color: white });
  right(money(rest), R - 14, y + 2, 16, bold, white);

  // Détails du paiement
  y -= 44;
  const details: [string, string][] = [[t.paidOn, d.paidOn ? new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(d.paidOn + "T12:00:00Z")) : t.none], [t.method, d.method || t.none]];
  if (d.txRef) details.push([t.tx, d.txRef]);
  for (const [k, v] of details) {
    page.drawText(clean(k).toUpperCase(), { x: M, y, size: 8, font: bold, color: slate });
    page.drawText(clean(v), { x: M + 170, y, size: 11, font, color: night });
    y -= 20;
  }
  if (d.notes.trim()) {
    y -= 4;
    page.drawText(clean(t.notes).toUpperCase(), { x: M, y, size: 8, font: bold, color: slate });
    for (const l of wrap(d.notes, font, 10.5, R - M - 170).slice(0, 4)) { page.drawText(l, { x: M + 170, y, size: 10.5, font, color: night }); y -= 14; }
    y -= 6;
  }

  // Mention + signature
  const noteLines = wrap(settled ? `${t.legal} ${t.paidDoc}` : t.legal, font, 9.5, R - M);
  let ny = Math.min(y - 14, 252);
  for (const l of noteLines) { page.drawText(l, { x: M, y: ny, size: 9.5, font, color: slate }); ny -= 13; }
  const sy = 108;
  page.drawText(clean(t.issuedBy).toUpperCase(), { x: M, y: sy + 38, size: 8, font: bold, color: slate });
  page.drawText(clean(d.issuer), { x: M, y: sy + 22, size: 11.5, font: bold, color: night });
  page.drawText(clean(t.sign).toUpperCase(), { x: R - 210, y: sy + 96, size: 8, font: bold, color: slate });
  page.drawLine({ start: { x: R - 210, y: sy }, end: { x: R, y: sy }, thickness: 0.8, color: slate });
  try {
    const dir = path.join(process.cwd(), "receipt-assets");
    const stamp = await doc.embedPng(await readFile(path.join(dir, "stamp.png")));
    const sig = await doc.embedPng(await readFile(path.join(dir, "signature.png")));
    page.drawImage(stamp, { x: R - 205, y: sy - 6, width: 88, height: 88, opacity: 0.92 });
    const sw = 118, sh = sw * (sig.height / sig.width);
    page.drawImage(sig, { x: R - 128, y: sy + 8, width: sw, height: sh });
  } catch { /* sans images : la zone reste vierge pour une signature manuscrite */ }

  // Pied de page
  page.drawRectangle({ x: 0, y: 0, width: W, height: 74, color: night });
  page.drawText(clean(t.thanks), { x: M, y: 48, size: 11, font: bold, color: white });
  const contact = [d.contactEmail, d.contactPhone, d.site.replace(/^https?:\/\//, "")].filter(Boolean).join("   |   ");
  page.drawText(clean(contact), { x: M, y: 30, size: 9, font, color: rgb(0.62, 0.72, 0.87) });
  right("DONEVA WEB", R, 48, 11, bold, sky);
  return doc.save();
}
