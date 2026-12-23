"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CanvasView } from "@/components/canvas-view";
import { SportPhoto } from "@/components/sport-photo";
import { videoEmbed } from "@/lib/canvas";
import { money } from "@/lib/format";
import { photos } from "@/lib/photos";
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
  const fallbackPhoto = event?.photo ?? company.photo ?? photos.hero;
  const [modality, setModality] = useState("Todas");
  const [planId, setPlanId] = useState(plans[0]?.id ?? "");
  const [lightbox, setLightbox] = useState<string | null>(null);

  const visibleClasses = useMemo(
    () => (modality === "Todas" ? classes : classes.filter((item) => item.modality === modality)),
    [classes, modality],
  );
  const selectedPlan = plans.find((plan) => plan.id === planId) ?? plans[0];

  useEffect(() => {
    if (!lightbox) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setLightbox(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  return (
    <div className="space-y-8">
      {blocks.map((block) => (
        <section key={block.id}>
          {block.type === "hero" ? (
            <div className="relative min-h-[420px] overflow-hidden">
              {block.video ? (
                videoEmbed(block.video) ? (
                  <iframe
                    src={videoEmbed(block.video)}
                    title={block.title}
                    className="absolute inset-0 h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video src={block.video} className="absolute inset-0 h-full w-full object-cover" autoPlay muted loop playsInline />
                )
              ) : (
                <SportPhoto src={block.photo || fallbackPhoto} alt={block.title} className="hero-drift absolute inset-0" />
              )}
              <div className="hero-scrim absolute inset-0 opacity-90" />
              <div className="relative flex min-h-[420px] flex-col justify-end p-6 md:p-10">
                <p className="text-sm" style={{ color: company.primary }}>
                  {company.segment} em {company.city}
                </p>
                <h1 className="mt-2 max-w-3xl font-display text-5xl leading-none md:text-7xl">{block.title}</h1>
                <p className="mt-4 max-w-xl text-white/85">{block.body}</p>
                <p className="mt-4 text-sm text-white/70">{company.bannerLabel}</p>
              </div>
            </div>
          ) : null}

          {block.type === "banner" ? (
            <div className="relative overflow-hidden border-y border-border">
              {block.photo ? <SportPhoto src={block.photo} alt="" className="absolute inset-0 opacity-35" /> : null}
              {block.video && !block.photo ? (
                <video src={block.video} className="absolute inset-0 h-full w-full object-cover opacity-35" autoPlay muted loop playsInline />
              ) : null}
              <div className="relative flex flex-col gap-2 py-5 md:flex-row md:items-center md:justify-between">
                <h2 className="font-display text-3xl">{block.title}</h2>
                <p className="max-w-xl text-muted-foreground">{block.body}</p>
              </div>
            </div>
          ) : null}

          {block.type === "modalidades" ? (
            <div>
              <h2 className="font-display text-4xl">{block.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{block.body}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {company.modalities.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setModality(item);
                      document.getElementById("grade-da-semana")?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className={`border bg-card px-4 py-5 text-left ${modality === item ? "border-primary" : "border-border"}`}
                  >
                    <p className="font-display text-2xl" style={{ color: company.primary }}>
                      {item}
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">Ver horários desta modalidade</p>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {block.type === "horarios" ? (
            <div id="grade-da-semana" className="scroll-mt-24">
              <h2 className="font-display text-4xl">{block.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{company.hours}</p>
              <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                {["Todas", ...company.modalities].map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="sport-chip shrink-0"
                    aria-pressed={modality === item}
                    onClick={() => setModality(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="mt-4 divide-y divide-border border-y border-border">
                {visibleClasses.length === 0 ? (
                  <p className="py-4 text-sm text-muted-foreground">Nenhuma turma nesta modalidade. Escolha outra ou veja todas.</p>
                ) : null}
                {visibleClasses.map((item) => (
                  <div key={item.id} className="flex flex-col gap-1 py-3 md:flex-row md:justify-between">
                    <span>
                      {item.name}
                      <span className="ml-2 text-sm text-muted-foreground">{item.modality}</span>
                    </span>
                    <span className="text-muted-foreground">{item.schedule}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {block.type === "planos" ? (
            <div>
              <h2 className="font-display text-4xl">{block.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{block.body}</p>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {plans.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setPlanId(plan.id)}
                    className={`border bg-card p-5 text-left ${selectedPlan?.id === plan.id ? "border-primary" : "border-border"}`}
                  >
                    <p className="font-display text-3xl">{plan.name}</p>
                    <p className="mt-1 text-lg" style={{ color: company.primary }}>
                      {money(plan.price)}
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
                    <p className="mt-2 text-sm">
                      {plan.fidelityMonths > 0 ? `Fidelidade de ${plan.fidelityMonths} meses` : "Sem fidelidade"}
                    </p>
                  </button>
                ))}
              </div>
              {selectedPlan && !event ? (
                <Link
                  href={`/e/${company.slug}/matricula?plano=${selectedPlan.id}`}
                  className="mt-4 inline-flex min-h-11 items-center px-5 text-sm font-semibold text-black"
                  style={{ background: company.primary }}
                >
                  Matricular no plano {selectedPlan.name}
                </Link>
              ) : null}
            </div>
          ) : null}

          {block.type === "depoimentos" ? (
            <div>
              <h2 className="font-display text-4xl">{block.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{block.body}</p>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {(company.testimonials ?? []).map((item) => (
                  <blockquote key={item.name} className="border border-border bg-card p-5">
                    <p>{item.text}</p>
                    <footer className="mt-3 text-sm text-muted-foreground">
                      {item.name}, {item.role}
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          ) : null}

          {block.type === "galeria" ? (
            <div>
              <h2 className="font-display text-4xl">{block.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{block.body}</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {(block.photos?.filter(Boolean).length ? block.photos.filter(Boolean) : company.gallery ?? [company.photo]).slice(0, 4).map((src, index, list) => (
                  <button
                    key={`${src}-${index}`}
                    type="button"
                    onClick={() => setLightbox(src)}
                    className={`photo-zoom overflow-hidden ${list.length === 3 && index === 0 ? "col-span-2 min-h-56" : "min-h-40 md:min-h-52"}`}
                  >
                    <SportPhoto src={src} alt={`${company.name}, foto ${index + 1}`} />
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {block.type === "faq" ? (
            <div>
              <h2 className="font-display text-4xl">{block.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{block.body}</p>
              <div className="mt-4 divide-y divide-border border-y border-border">
                {(company.faqs ?? []).map((item) => (
                  <details key={item.question} className="faq-item py-1">
                    <summary className="cursor-pointer font-medium">{item.question}</summary>
                    <p className="mt-2 text-sm text-muted-foreground">{item.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          ) : null}

          {block.type === "livre" ? (
            <div>
              <h2 className="font-display text-4xl">{block.title}</h2>
              {block.body ? <p className="mt-2 text-sm text-muted-foreground">{block.body}</p> : null}
              <div className="mt-4">
                <CanvasView rows={block.rows ?? []} />
              </div>
            </div>
          ) : null}

          {block.type === "cta" ? (
            <div className="relative flex flex-col gap-4 overflow-hidden border border-border bg-card p-6 md:flex-row md:items-center md:justify-between">
              {block.photo ? <SportPhoto src={block.photo} alt="" className="absolute inset-0 opacity-30" /> : null}
              <div className="relative">
                <h2 className="font-display text-4xl">{block.title}</h2>
                <p className="mt-2 text-muted-foreground">{block.body}</p>
              </div>
              <Link
                href={event ? `/e/${company.slug}/eventos/${event.slug}` : `/e/${company.slug}/matricula`}
                className="relative inline-flex min-h-11 items-center px-5 font-semibold text-black"
                style={{ background: company.primary }}
              >
                {event ? "Garantir ingresso" : "Fazer matrícula"}
              </Link>
            </div>
          ) : null}
        </section>
      ))}

      {lightbox ? (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Foto ampliada">
          <button
            type="button"
            className="absolute right-4 top-4 inline-flex min-h-11 items-center bg-primary px-4 text-sm font-semibold text-black"
            onClick={() => setLightbox(null)}
          >
            Fechar foto
          </button>
          <img src={lightbox} alt="Foto ampliada" className="max-h-[86vh] max-w-full object-contain" />
        </div>
      ) : null}
    </div>
  );
}
