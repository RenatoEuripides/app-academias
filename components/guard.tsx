"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { homeForRole } from "@/lib/permissions";
import { useAppStore, useCompany, useSessionUser } from "@/lib/store";
import type { Company, Role } from "@/lib/types";

export function CompanyGuard({
  slug,
  allow,
  children,
}: {
  slug: string;
  allow: Role[];
  children: React.ReactNode | ((company: Company) => React.ReactNode);
}) {
  const router = useRouter();
  const company = useCompany(slug);
  const user = useSessionUser();
  const session = useAppStore((state) => state.session);
  const hydrated = useAppStore((state) => state.hydrated);
  const content = typeof children === "function" ? (company ? children(company) : null) : children;

  useEffect(() => {
    if (!hydrated) return;
    if (!company) return;
    if (!session || !user) {
      const perfil = allow.includes("aluno") ? "aluno" : allow.includes("professor") ? "professor" : "empresa";
      router.replace(`/login?perfil=${perfil}`);
      return;
    }
    if (user.companyId !== company.id || !allow.includes(user.role)) {
      router.replace(homeForRole(user.role, company.slug));
    }
  }, [allow, company, hydrated, router, session, user]);

  return (
    <>
      {content}
      {hydrated && !company ? (
        <p className="p-6 text-sm text-muted-foreground">Empresa não encontrada.</p>
      ) : null}
      {hydrated && company && (!user || user.companyId !== company.id || !allow.includes(user.role)) ? (
        <p className="p-6 text-sm text-muted-foreground">Redirecionando...</p>
      ) : null}
    </>
  );
}
