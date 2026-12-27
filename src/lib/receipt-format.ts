export function formatAmount(raw: string | number): string {
  const n = Number(raw);
  if (!Number.isFinite(n)) return String(raw);
  const fixed = Number.isInteger(n) ? n.toFixed(0) : n.toFixed(2);
  const [i, d] = fixed.split(".");
  return i.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (d ? "," + d : "");
}
