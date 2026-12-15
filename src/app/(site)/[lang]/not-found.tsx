import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <section className="bg-hero flex min-h-[80vh] items-center pt-24">
      <div className="container-x text-center">
        <Logo className="mx-auto h-14 w-auto" />
        <p className="gradient-text mt-10 text-7xl font-extrabold">404</p>
        <h1 className="mt-3 text-3xl font-extrabold">Page introuvable · Page not found</h1>
        <p className="mx-auto mt-3 max-w-md text-white/75">
          La page que vous cherchez n&apos;existe pas ou a été déplacée. / The page you are looking for does not exist or has been moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/fr" className="btn btn-primary">Accueil</Link>
          <Link href="/en" className="btn btn-ghost">Home</Link>
        </div>
      </div>
    </section>
  );
}
