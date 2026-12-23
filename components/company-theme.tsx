"use client";

import type { Company } from "@/lib/types";

export function CompanyTheme({
  company,
  children,
}: {
  company: Company;
  children: React.ReactNode;
}) {
  return (
    <div
      style={
        {
          "--brand": company.primary,
          "--primary": company.primary,
          "--ring": company.primary,
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
}
