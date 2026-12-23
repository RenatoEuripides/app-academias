"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { homeForRole, roleLabels } from "@/lib/permissions";
import { useAppStore } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const users = useAppStore((state) => state.users);
  const companies = useAppStore((state) => state.companies);
  const login = useAppStore((state) => state.login);
  const resetDemo = useAppStore((state) => state.resetDemo);
  const [email, setEmail] = useState("zara.b@example.net");

  function enter(nextEmail: string) {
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
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-6">
      <BrandMark />
      <div className="mt-8 grid gap-6 md:grid-cols-[0.9fr_1.1fr]">
        <form
          className="border border-border bg-card p-5"
          onSubmit={(event) => {
            event.preventDefault();
            enter(email);
          }}
        >
          <h1 className="font-display text-3xl">Entrar</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Login de demonstração. Qualquer senha é aceita nesta versão.
          </p>
          <div className="mt-5 space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" value={email} onChange={(event) => setEmail(event.target.value)} />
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
          <h2 className="font-display text-2xl">Contas para testar</h2>
          <div className="mt-4 max-h-[520px] space-y-2 overflow-auto">
            {users.map((user) => {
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
                    {roleLabels[user.role]} · {company?.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
