import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginButtons } from "@/components/LoginButtons";
import { LogoMark } from "@/components/ui/icons";
import { isSupabaseConfigured } from "@/lib/data/provider";
import { buttonClasses } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  if (!isSupabaseConfigured()) {
    // modo demo: não há login social; todo visitante já tem um perfil local
    redirect("/");
  }
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm text-center">
        <LogoMark className="mx-auto size-16" />
        <h1 className="mt-6 text-2xl font-bold tracking-tight">Copa Bolão</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-text-dim">
          Palpite nos placares da Copa 2026, marque pontos e dispute o ranking
          com seus amigos.
        </p>
        <div className="mt-8 space-y-3">
          <LoginButtons />
          <Link href="/" className={buttonClasses("ghost", "md") + " w-full"}>
            Só quero ver os jogos
          </Link>
        </div>
      </div>
    </main>
  );
}
