/** Halos lumineux animés (décoratifs) : à placer dans un parent « relative overflow-hidden ». */
export function Aurora({ sparkles = true, className = "" }: { sparkles?: boolean; className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      <span className="aurora-blob aurora-a" />
      <span className="aurora-blob aurora-b" />
      <span className="aurora-blob aurora-c" />
      {sparkles && <span className="sparkles" />}
    </div>
  );
}
