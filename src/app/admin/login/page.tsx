import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "@/components/admin/LoginForm";

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  return (
    <div className="mx-auto mt-16 max-w-md">
      <div className="card-light p-8">
        <p className="text-2xl font-extrabold">DONEVA <span className="text-electric">WEB</span></p>
        <h1 className="mt-1 text-lg font-bold">Connexion à l&apos;administration</h1>
        <LoginForm />
      </div>
    </div>
  );
}
