// Transition douce entre les pages (désactivée si l'utilisateur réduit les animations).
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
