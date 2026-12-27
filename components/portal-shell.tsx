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
  const professor = kind === "professor";

  return (
    <div className={professor ? "env-professor" : "env-aluno"}>
      <div className="relative min-h-40 overflow-hidden">
        <SportPhoto src={company.photo} alt={company.name} className="absolute inset-0" />
        <div className="portal-hero-scrim absolute inset-0" />
        <div className="portal-hero-copy relative mx-auto flex min-h-40 max-w-5xl flex-col justify-end gap-3 px-4 py-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm" style={{ color: professor ? "#e2c27a" : company.primary }}>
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
      {professor ? null : <div className="h-2" style={{ background: company.primary }} />}
      <nav className="border-b border-border">
        <div className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4">
          {links.map((link) => {
            const href = `${base}${link.href}`;
            const active = link.href === "" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
            const activeClass = professor
              ? "border-[#e2c27a] text-[#f4efe6]"
              : "border-transparent text-black";
            return (
              <Link
                key={link.label}
                href={href}
                className={`shrink-0 px-3 py-3 text-sm ${
                  professor
                    ? `border-b-2 ${active ? activeClass : "border-transparent text-[#cbbba8]"}`
                    : `my-2 ${active ? "text-black" : "text-[#3d524a]"}`
                }`}
                style={!professor && active ? { background: company.primary } : undefined}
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
