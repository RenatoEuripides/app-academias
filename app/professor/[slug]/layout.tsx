"use client";

import { useParams } from "next/navigation";
import { CompanyGuard } from "@/components/guard";
import { PortalShell } from "@/components/portal-shell";
import { useCompany } from "@/lib/store";

const links = [
  { href: "", label: "Início" },
  { href: "/turmas", label: "Turmas" },
  { href: "/alunos", label: "Alunos" },
  { href: "/aulas", label: "Aulas" },
];

export default function ProfessorLayout({ children }: { children: React.ReactNode }) {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);

  return (
    <CompanyGuard slug={params.slug} allow={["professor", "dono", "gestor"]}>
      {company ? (
        <PortalShell company={company} kind="professor" links={links}>
          {children}
        </PortalShell>
      ) : (
        children
      )}
    </CompanyGuard>
  );
}
