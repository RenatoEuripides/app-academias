"use client";

import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { useAppStore } from "@/lib/store";

const buttonClass = "inline-flex h-8 items-center px-3 text-sm font-medium";

const segments = [
  "Academia",
  "Estúdio",
  "Crossfit",
  "Personal",
  "Artes marciais",
  "Natação",
  "Arena",
];

export default function HomePage() {
  const companies = useAppStore((state) => state.companies);

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <BrandMark />
        <div className="flex gap-2">
          <Link href="/login" className={`${buttonClass} hover:bg-secondary`}>
            Entrar
          </Link>
          <Link href="/cadastro" className={`${buttonClass} bg-primary text-primary-foreground`}>
            Criar empresa
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16">
        <section className="grid gap-8 border border-border bg-black/70 p-6 md:grid-cols-[1.2fr_0.8fr] md:p-10">
          <div>
            <p className="text-sm text-primary">Sistema white-label para operação esportiva</p>
            <h1 className="mt-4 max-w-3xl font-display text-5xl leading-[0.95] md:text-7xl">
              Cada empresa entra com a própria marca.
            </h1>
            <p className="mt-5 max-w-xl text-muted-foreground">
              Matrícula, CRM, financeiro, eventos, treinos e páginas públicas no mesmo ambiente.
              Os dados desta versão são de demonstração.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/cadastro" className={`${buttonClass} bg-primary text-primary-foreground`}>
                Começar cadastro
              </Link>
              <Link href="/login" className={`${buttonClass} border border-border`}>
                Ver contas demo
              </Link>
            </div>
          </div>
          <div className="scanline border border-primary/40 p-5">
            <p className="font-display text-6xl text-primary">07</p>
            <p className="mt-2 text-sm text-muted-foreground">módulos navegáveis nesta build</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {segments.map((item) => (
                <span key={item} className="border border-border px-2 py-1 text-xs">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-3xl">Empresas de demonstração</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {companies.map((company) => (
              <Link
                key={company.id}
                href={`/e/${company.slug}`}
                className="clip-panel border border-border bg-card p-5 transition-colors hover:border-primary"
              >
                <span
                  className="grid size-10 place-items-center font-display font-bold text-black"
                  style={{ background: company.primary }}
                >
                  {company.logoText}
                </span>
                <h3 className="mt-4 font-display text-2xl">{company.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {company.segment} · {company.city}
                </p>
                <p className="mt-3 text-sm">{company.tagline}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
