"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { homeForRole } from "@/lib/permissions";
import { useAppStore, useCompany, useSessionUser } from "@/lib/store";
import type { Role } from "@/lib/types";

export function CompanyGuard({
  slug,
  allow,
  children,
}: {
  slug: string;
  allow: Role[];
  children: (company: NonNullable<ReturnType<typeof useCompany>>) => React.ReactNode;
}) {
  const router = useRouter();
  const company = useCompany(slug);
  const user = useSessionUser();
  const session = useAppStore((state) => state.session);

  useEffect(() => {
    if (!company) return;
    if (!session || !user) {
      router.replace("/login");
      return;
    }
    if (user.companyId !== company.id || !allow.includes(user.role)) {
      router.replace(homeForRole(user.role, company.slug));
    }
  }, [allow, company, router, session, user]);

  if (!company) {
    return <p className="p-6 text-sm text-muted-foreground">Empresa não encontrada.</p>;
  }
  if (!user || user.companyId !== company.id || !allow.includes(user.role)) {
    return <p className="p-6 text-sm text-muted-foreground">Redirecionando...</p>;
  }
  return <>{children(company)}</>;
}
