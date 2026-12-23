"use client";

import Link from "next/link";
import { money } from "@/lib/format";
import type { ClassGroup, Company, PageBlock, Plan, SportEvent } from "@/lib/types";

export function PageRenderer({
  company,
  blocks,
  plans,
  classes,
  event,
}: {
  company: Company;
  blocks: PageBlock[];
  plans: Plan[];
  classes: ClassGroup[];
  event?: SportEvent;
}) {
  return (
    <div className="space-y-6">
      {blocks.map((block) => (
        <section key={block.id} className="clip-panel border border-border bg-card/80 p-6 md:p-8">
          {block.type === "hero" ? (
            <div className="grid gap-6 md:grid-cols-[1.3fr_0.7fr] md:items-end">
              <div>
                <p className="text-sm text-primary">{company.segment} · {company.city}</p>
                <h1 className="mt-3 max-w-3xl font-display text-4xl leading-none md:text-6xl">{block.title}</h1>
                <p className="mt-4 max-w-xl text-muted-foreground">{block.body}</p>
              </div>
              <div className="border border-primary/40 bg-black p-4">
                <p className="font-display text-5xl text-primary">{company.logoText}</p>
                <p className="mt-3 text-sm">{company.bannerLabel}</p>
              </div>
            </div>
          ) : null}

          {block.type === "banner" ? (
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <h2 className="font-display text-2xl">{block.title}</h2>
              <p className="text-muted-foreground">{block.body}</p>
            </div>
          ) : null}

          {block.type === "modalidades" ? (
            <div>
              <h2 className="font-display text-2xl">{block.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{block.body}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {company.modalities.map((item) => (
                  <span key={item} className="border border-primary/50 px-3 py-1 text-sm text-primary">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {block.type === "horarios" ? (
            <div>
              <h2 className="font-display text-2xl">{block.title}</h2>
              <div className="mt-4 divide-y divide-border">
                {classes.map((item) => (
                  <div key={item.id} className="flex flex-col gap-1 py-3 md:flex-row md:justify-between">
                    <span>{item.name}</span>
                    <span className="text-muted-foreground">{item.schedule}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {block.type === "planos" ? (
            <div>
              <h2 className="font-display text-2xl">{block.title}</h2>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {plans.map((plan) => (
                  <div key={plan.id} className="border border-border p-4">
                    <p className="font-display text-xl">{plan.name}</p>
                    <p className="mt-1 text-primary">{money(plan.price)}</p>
                    <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {block.type === "depoimentos" || block.type === "galeria" || block.type === "faq" ? (
            <div>
              <h2 className="font-display text-2xl">{block.title}</h2>
              <p className="mt-2 text-muted-foreground">{block.body}</p>
            </div>
          ) : null}

          {block.type === "cta" ? (
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="font-display text-2xl">{block.title}</h2>
                <p className="mt-2 text-muted-foreground">{block.body}</p>
              </div>
              <Link
                href={event ? `/e/${company.slug}/eventos/${event.slug}` : `/e/${company.slug}/matricula`}
                className="inline-flex h-10 items-center bg-primary px-4 font-medium text-primary-foreground"
              >
                {event ? "Garantir ingresso" : "Fazer matrícula"}
              </Link>
            </div>
          ) : null}
        </section>
      ))}
    </div>
  );
}
