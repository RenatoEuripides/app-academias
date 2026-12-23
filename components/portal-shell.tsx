"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SportPhoto } from "@/components/sport-photo";
import { Button } from "@/components/ui/button";
import { useAppStore, useSessionUser } from "@/lib/store";
import type { Company } from "@/lib/types";

export function PortalShell({
  company,
  kind,
  links,
  children,
}: {
  company: Company;
  kind: "professor" | "aluno";
  links: { href: string; label: string }[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useSessionUser();
  const logout = useAppStore((state) => state.logout);
  const base = `/${kind}/${company.slug}`;
  const title = kind === "professor" ? "Área do professor" : "Área do aluno";

  return (
    <div className="min-h-screen">
      <div className="relative min-h-40 overflow-hidden">
        <SportPhoto src={company.photo} alt={company.name} className="absolute inset-0" />
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative mx-auto flex min-h-40 max-w-5xl flex-col justify-end gap-3 px-4 py-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm" style={{ color: company.primary }}>
              {title}
            </p>
            <h1 className="font-display text-5xl leading-none">{user?.name}</h1>
            <p className="mt-1 text-sm text-white/80">
              {company.name}
              {user?.specialty ? `, ${user.specialty}` : ""}
            </p>
          </div>
          <div className="flex gap-2">
            {user && user.role !== kind ? (
              <Button variant="outline" onClick={() => router.push(`/app/${company.slug}`)}>
                Painel da empresa
              </Button>
            ) : null}
            <Button
              variant="outline"
              onClick={() => {
                logout();
                router.push(`/login?perfil=${kind}`);
              }}
            >
              Sair
            </Button>
          </div>
        </div>
      </div>
      <nav className="border-b border-border">
        <div className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4">
          {links.map((link) => {
            const href = `${base}${link.href}`;
            const active = link.href === "" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={link.label}
                href={href}
                className={`shrink-0 border-b-2 px-3 py-3 text-sm ${active ? "border-primary text-foreground" : "border-transparent text-muted-foreground"}`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
