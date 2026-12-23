"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu } from "lucide-react";
import { SportPhoto } from "@/components/sport-photo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { canAccess, roleLabels, type CompanyNavKey } from "@/lib/permissions";
import { useAppStore, useSessionUser } from "@/lib/store";
import type { Company } from "@/lib/types";

const links: { key: CompanyNavKey; href: string; label: string }[] = [
  { key: "dashboard", href: "", label: "Início" },
  { key: "crm", href: "/crm", label: "CRM" },
  { key: "clientes", href: "/clientes", label: "Clientes" },
  { key: "planos", href: "/planos", label: "Planos" },
  { key: "financeiro", href: "/financeiro", label: "Financeiro" },
  { key: "mensageria", href: "/mensageria", label: "Mensageria" },
  { key: "disparos", href: "/disparos", label: "Disparos" },
  { key: "colaboradores", href: "/colaboradores", label: "Colaboradores" },
  { key: "pagina", href: "/pagina", label: "Página pública" },
  { key: "eventos", href: "/eventos", label: "Eventos" },
  { key: "treinos", href: "/treinos", label: "Treinos" },
  { key: "professores", href: "/professores", label: "Professores" },
  { key: "suporte", href: "/suporte", label: "Suporte" },
  { key: "configuracoes", href: "/configuracoes", label: "Configurações" },
];

function Nav({ company, onNavigate }: { company: Company; onNavigate?: () => void }) {
  const pathname = usePathname();
  const user = useSessionUser();
  const role = user?.role ?? "dono";
  return (
    <nav className="space-y-1">
      {links
        .filter((link) => canAccess(role, link.key))
        .map((link) => {
          const href = `/app/${company.slug}${link.href}`;
          const active = link.href === "" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={link.key}
              href={href}
              onClick={onNavigate}
              className={`block px-3 py-2 text-sm ${active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}
            >
              {link.label}
            </Link>
          );
        })}
    </nav>
  );
}

export function AppShell({ company, children }: { company: Company; children: React.ReactNode }) {
  const user = useSessionUser();
  const logout = useAppStore((state) => state.logout);
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen md:grid md:grid-cols-[250px_1fr]">
      <aside className="hidden border-r border-border bg-black md:block">
        <div className="relative h-28">
          <SportPhoto src={company.photo} alt={company.name} />
          <div className="absolute inset-0 bg-black/45" />
        </div>
        <div className="p-4">
          <div className="mb-6 flex items-center gap-3">
            <span className="grid size-10 place-items-center font-display text-2xl text-black" style={{ background: company.primary }}>
              {company.logoText}
            </span>
            <div>
              <p className="font-display text-2xl leading-none">{company.name}</p>
              <p className="text-xs text-muted-foreground">{user ? roleLabels[user.role] : "Visitante"}</p>
            </div>
          </div>
          <Nav company={company} />
        </div>
      </aside>
      <div>
        <header className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2 md:hidden">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger render={<Button variant="outline" size="icon" />}>
                <Menu className="size-4" />
              </SheetTrigger>
              <SheetContent side="left" className="bg-black p-4">
                <Nav company={company} onNavigate={() => setMenuOpen(false)} />
              </SheetContent>
            </Sheet>
            <span className="font-display text-2xl">{company.name}</span>
          </div>
          <p className="hidden text-sm text-muted-foreground md:block">
            Dados de demonstração. Pagamentos e disparos são simulados.
          </p>
          <div className="flex gap-2">
            {user?.role === "professor" ? (
              <Button variant="outline" size="sm" onClick={() => router.push(`/professor/${company.slug}`)}>
                Área do professor
              </Button>
            ) : null}
            <Button variant="outline" size="sm" onClick={() => router.push(`/e/${company.slug}`)}>
              Página pública
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                logout();
                router.push("/login");
              }}
            >
              Sair
            </Button>
          </div>
        </header>
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
