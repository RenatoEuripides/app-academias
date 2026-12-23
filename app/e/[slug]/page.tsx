"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { CompanyTheme } from "@/components/company-theme";
import { PageRenderer } from "@/components/page-renderer";
import { SportPhoto } from "@/components/sport-photo";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";

export default function PublicCompanyPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const plans = useCompanyItems(useAppStore((state) => state.plans), company?.id).filter((plan) => plan.active !== false);
  const classes = useCompanyItems(useAppStore((state) => state.classes), company?.id);
  const events = useCompanyItems(useAppStore((state) => state.events), company?.id);

  if (!company) return <p className="p-6">Empresa não encontrada.</p>;

  return (
    <CompanyTheme company={company}>
      <div className="min-h-screen">
        <header className="sticky top-0 z-30 border-b border-border bg-black/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center font-display text-2xl text-black" style={{ background: company.primary }}>
              {company.logoText}
            </span>
            <div>
              <p className="font-display text-3xl leading-none">{company.name}</p>
              <p className="text-sm text-muted-foreground">{company.tagline}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 sm:justify-end">
            <Link href={`/login?perfil=aluno`} className="inline-flex h-10 items-center border border-border px-3 text-sm">
              Área do aluno
            </Link>
            <Link href={`/login?perfil=professor`} className="inline-flex h-10 items-center border border-border px-3 text-sm">
              Área do professor
            </Link>
            <Link
              href={`/e/${company.slug}/matricula`}
              className="inline-flex h-10 items-center px-4 text-sm font-semibold text-black"
              style={{ background: company.primary }}
            >
              Matricular
            </Link>
          </div>
          </div>
        </header>
        <div className="mx-auto max-w-6xl px-4 pb-16">
          <PageRenderer company={company} blocks={company.page} plans={plans} classes={classes} />
          <section className="mt-12 grid gap-6 border-t border-border pt-8 md:grid-cols-3">
            <div>
              <h2 className="font-display text-3xl">A unidade</h2>
              <p className="mt-2 text-sm text-muted-foreground">{company.about}</p>
            </div>
            <div>
              <h2 className="font-display text-3xl">Onde treinar</h2>
              <p className="mt-2 text-sm">{company.address}</p>
              <p className="mt-1 text-sm text-muted-foreground">{company.hours}</p>
              {company.phone ? <p className="mt-1 text-sm">{company.phone}</p> : null}
            </div>
            <div>
              <h2 className="font-display text-3xl">Pagamento</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Matrícula e ingresso usam a marca de {company.name}. PIX e cartão aparecem no checkout desta unidade.
              </p>
            </div>
          </section>
          <section className="mt-10">
            <h2 className="font-display text-4xl">Eventos</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {events.map((event) => (
                <Link key={event.id} href={`/e/${company.slug}/eventos/${event.slug}`} className="overflow-hidden border border-border hover:border-primary">
                  <div className="relative h-40">
                    <SportPhoto src={event.photo} alt={event.name} />
                  </div>
                  <div className="p-4">
                    <p className="font-display text-3xl">{event.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {event.date}, {event.place}
                    </p>
                    <p className="mt-2 text-sm">{event.summary}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
        <div className="sticky-enroll">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
            <p className="text-sm">{company.bannerLabel}</p>
            <Link
              href={`/e/${company.slug}/matricula`}
              className="inline-flex min-h-11 items-center px-4 text-sm font-semibold text-black"
              style={{ background: company.primary }}
            >
              Matricular
            </Link>
          </div>
        </div>
      </div>
    </CompanyTheme>
  );
}
