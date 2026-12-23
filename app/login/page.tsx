"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { BrandMark } from "@/components/brand-mark";
import { SportPhoto } from "@/components/sport-photo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { homeForRole, roleLabels } from "@/lib/permissions";
import { photos } from "@/lib/photos";
import { useAppStore } from "@/lib/store";

const profiles = [
  { id: "empresa", label: "Empresa", hint: "Dono, gestor, recepção, financeiro e marketing entram no painel." },
  { id: "professor", label: "Professor", hint: "O professor vê só as turmas, os alunos e as aulas dele." },
  { id: "aluno", label: "Aluno", hint: "O aluno vê plano, treino, cobranças e suporte." },
] as const;

type Profile = (typeof profiles)[number]["id"];

function profileOf(role: string): Profile {
  if (role === "professor") return "professor";
  if (role === "aluno") return "aluno";
  return "empresa";
}

const demoEmail: Record<Profile, string> = {
  empresa: "zara.b@example.net",
  professor: "leo.a@example.org",
  aluno: "hannah.h@example.com",
};

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const users = useAppStore((state) => state.users);
  const companies = useAppStore((state) => state.companies);
  const login = useAppStore((state) => state.login);
  const resetDemo = useAppStore((state) => state.resetDemo);
  const requested = searchParams.get("perfil");
  const profile: Profile = requested === "professor" || requested === "aluno" || requested === "empresa" ? requested : "empresa";
  const [email, setEmail] = useState(demoEmail[profile]);
  const [emailProfile, setEmailProfile] = useState(profile);
  const currentEmail = emailProfile === profile ? email : demoEmail[profile];
  const visibleUsers = useMemo(() => users.filter((user) => profileOf(user.role) === profile), [profile, users]);
  const activeProfile = profiles.find((item) => item.id === profile) ?? profiles[0];

  function enter(nextEmail: string) {
    const account = users.find((item) => item.email.toLowerCase() === nextEmail.trim().toLowerCase());
    if (!account) {
      toast.error("Conta não encontrada. Use um e-mail da lista de demonstração.");
      return;
    }
    if (profileOf(account.role) !== profile) {
      toast.error(`Esta conta entra pela porta de ${profiles.find((item) => item.id === profileOf(account.role))?.label.toLowerCase()}.`);
      return;
    }
    const user = login(nextEmail);
    if (!user) {
      toast.error("Conta não encontrada. Use um e-mail da lista de demonstração.");
      return;
    }
    const company = companies.find((item) => item.id === user.companyId);
    if (!company) return;
    router.push(homeForRole(user.role, company.slug));
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
      <div className="relative hidden min-h-screen lg:block">
        <SportPhoto src={photos.personal} alt="Coach acompanhando um agachamento" className="absolute inset-0" />
        <div className="absolute inset-0 bg-black/45" />
        <div className="relative flex h-full flex-col justify-end p-8">
          <p className="font-display text-5xl leading-none">Empresa, professor e aluno entram por portas diferentes</p>
          <p className="mt-3 max-w-md text-white/80">Cada perfil abre o ambiente da própria empresa. Os dados desta versão são de demonstração.</p>
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-3xl flex-col px-4 py-6">
        <BrandMark />
        <div className="mt-8 grid gap-6">
          <div className="grid grid-cols-3 gap-2">
            {profiles.map((item) => (
              <Link
                key={item.id}
                href={`/login?perfil=${item.id}`}
                className={`border px-3 py-3 text-center text-sm ${item.id === profile ? "border-primary text-primary" : "border-border"}`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <form
            className="border border-border bg-card p-5"
            onSubmit={(event) => {
              event.preventDefault();
              enter(currentEmail);
            }}
          >
            <h1 className="font-display text-5xl">Entrar como {activeProfile.label.toLowerCase()}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{activeProfile.hint} Qualquer senha é aceita nesta versão.</p>
            <div className="mt-5 space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                value={currentEmail}
                onChange={(event) => {
                  setEmailProfile(profile);
                  setEmail(event.target.value);
                }}
              />
            </div>
            <div className="mt-3 space-y-2">
              <Label htmlFor="senha">Senha</Label>
              <Input id="senha" type="password" defaultValue="demo" />
            </div>
            <Button className="mt-5 w-full" type="submit">
              Entrar no ambiente
            </Button>
            <Button className="mt-2 w-full" type="button" variant="outline" onClick={() => resetDemo()}>
              Restaurar dados demo
            </Button>
            <p className="mt-4 text-sm">
              Ainda não tem empresa? <Link href="/cadastro" className="text-primary">Criar agora</Link>
            </p>
          </form>
          <div className="border border-border p-5">
            <h2 className="font-display text-3xl">Contas de {activeProfile.label.toLowerCase()}</h2>
            <div className="mt-4 max-h-[520px] space-y-2 overflow-auto">
              {visibleUsers.map((user) => {
                const company = companies.find((item) => item.id === user.companyId);
                return (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => enter(user.email)}
                    className="flex w-full items-center justify-between border border-border px-3 py-2 text-left hover:border-primary"
                  >
                    <span>
                      <span className="block text-sm">{user.name}</span>
                      <span className="text-xs text-muted-foreground">{user.email}</span>
                    </span>
                    <span className="text-xs text-primary">
                      {roleLabels[user.role]}, {company?.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
