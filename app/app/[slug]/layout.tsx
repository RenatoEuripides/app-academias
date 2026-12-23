"use client";

import { useParams } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { CompanyGuard } from "@/components/guard";
import { CompanyTheme } from "@/components/company-theme";
import { useCompany } from "@/lib/store";

export default function CompanyLayout({ children }: { children: React.ReactNode }) {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);

  return (
    <CompanyGuard slug={params.slug} allow={["dono", "gestor", "recepcao", "financeiro", "professor", "marketing"]}>
      {company ? (
        <CompanyTheme company={company}>
          <AppShell company={company}>{children}</AppShell>
        </CompanyTheme>
      ) : (
        children
      )}
    </CompanyGuard>
  );
}
