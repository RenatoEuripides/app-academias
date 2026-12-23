"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { CompanyTheme } from "@/components/company-theme";
import { PageRenderer } from "@/components/page-renderer";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";

export default function PublicCompanyPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const plans = useCompanyItems(useAppStore((state) => state.plans), company?.id);
  const classes = useCompanyItems(useAppStore((state) => state.classes), company?.id);
  const events = useCompanyItems(useAppStore((state) => state.events), company?.id);

  if (!company) return <p className="p-6">Empresa não encontrada.</p>;

  return (
    <CompanyTheme company={company}>
      <div className="mx-auto min-h-screen max-w-5xl px-4 py-6">
        <header className="mb-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center font-display font-bold text-black" style={{ background: company.primary }}>
              {company.logoText}
            </span>
            <div>
              <p className="font-display text-xl">{company.name}</p>
              <p className="text-xs text-muted-foreground">{company.tagline}</p>
            </div>
          </div>
          <Link href={`/e/${company.slug}/matricula`} className="inline-flex h-8 items-center bg-primary px-3 text-sm font-medium text-primary-foreground">
            Matricular
          </Link>
        </header>
        <PageRenderer company={company} blocks={company.page} plans={plans} classes={classes} />
        <section className="mt-8">
          <h2 className="font-display text-2xl">Eventos</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {events.map((event) => (
              <Link key={event.id} href={`/e/${company.slug}/eventos/${event.slug}`} className="border border-border p-4 hover:border-primary">
                <p className="font-display text-xl">{event.name}</p>
                <p className="text-sm text-muted-foreground">{event.date} · {event.place}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </CompanyTheme>
  );
}
