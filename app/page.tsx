"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SportPhoto } from "@/components/sport-photo";
import { photos, segmentGallery } from "@/lib/photos";
import { useAppStore } from "@/lib/store";

const buttonClass = "inline-flex min-h-11 items-center px-5 text-sm font-semibold";

const modules = [
  {
    title: "Matrícula pelo link da empresa",
    body: "O aluno preenche dados, modalidade, turma, plano, fidelidade e contrato. O pagamento simulado entra no CRM e no financeiro daquela unidade.",
    photo: photos.personal,
  },
  {
    title: "Página pública editável",
    body: "Hero, banner, modalidades, horários, planos, depoimentos, galeria e perguntas frequentes. A empresa arrasta os blocos e publica.",
    photo: photos.academia,
  },
  {
    title: "Eventos com lote e cupom",
    body: "Cada prova tem página própria, lotes gratuitos ou pagos e checkout com a marca de quem organizou.",
    photo: photos.evento,
  },
  {
    title: "Gestão da unidade",
    body: "Dashboard, clientes, mensagens, disparos de e-mail e WhatsApp, colaboradores e permissões por perfil.",
    photo: photos.treino,
  },
  {
    title: "Treino para professor e aluno",
    body: "A empresa define o plano mensal. O professor monta a aula. O aluno vê o treino do dia e a semana.",
    photo: photos.crossfit,
  },
  {
    title: "Identidade no checkout",
    body: "A empresa escolhe Asaas ou Stripe. A tela de pagamento continua com logo, cores e banner da academia.",
    photo: photos.hero,
  },
];

function previewAt(clientX: number, clientY: number, apply: (key: string) => void) {
  const hit = document.elementFromPoint(clientX, clientY);
  const direct = hit?.closest<HTMLElement>("[data-preview]");
  if (direct?.dataset.preview) {
    apply(direct.dataset.preview);
    return;
  }
  const group = hit?.closest<HTMLElement>(".pass-preview");
  if (!group) return;
  let nearest: HTMLElement | null = null;
  let distance = Number.POSITIVE_INFINITY;
  for (const item of group.querySelectorAll<HTMLElement>("[data-preview]")) {
    const rect = item.getBoundingClientRect();
    const dx = clientX < rect.left ? rect.left - clientX : clientX > rect.right ? clientX - rect.right : 0;
    const dy = clientY < rect.top ? rect.top - clientY : clientY > rect.bottom ? clientY - rect.bottom : 0;
    const next = Math.hypot(dx, dy);
    if (next < distance) {
      distance = next;
      nearest = item;
    }
  }
  if (nearest?.dataset.preview && distance < 48) apply(nearest.dataset.preview);
}

function PassGroup({
  apply,
  className,
  children,
}: {
  apply: (key: string) => void;
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const row = node;
    function onTouchMove(event: globalThis.TouchEvent) {
      const touch = event.touches[0];
      if (!touch) return;
      previewAt(touch.clientX, touch.clientY, apply);
      if (row.scrollWidth > row.clientWidth + 8) {
        const rect = row.getBoundingClientRect();
        if (touch.clientX > rect.right - 48) row.scrollLeft += 18;
        if (touch.clientX < rect.left + 48) row.scrollLeft -= 18;
      }
      if (event.cancelable) event.preventDefault();
    }
    node.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => node.removeEventListener("touchmove", onTouchMove);
  }, [apply]);

  return (
    <div
      ref={ref}
      className={className}
      onPointerMove={(event: PointerEvent<HTMLElement>) => previewAt(event.clientX, event.clientY, apply)}
      onPointerDown={(event: PointerEvent<HTMLElement>) => previewAt(event.clientX, event.clientY, apply)}
      onTouchStart={(event) => {
        const touch = event.touches[0];
        if (touch) previewAt(touch.clientX, touch.clientY, apply);
      }}
    >
      {children}
    </div>
  );
}

export default function HomePage() {
  const companies = useAppStore((state) => state.companies);
  const classes = useAppStore((state) => state.classes);
  const [sport, setSport] = useState(segmentGallery[2]);
  const [companyId, setCompanyId] = useState(companies[0]?.id ?? "");
  const [moduleTitle, setModuleTitle] = useState(modules[0].title);

  const activeCompany = companies.find((company) => company.id === companyId) ?? companies[0];
  const activeModule = modules.find((item) => item.title === moduleTitle) ?? modules[0];
  const ticker = useMemo(() => {
    const rows = classes.map((item) => {
      const company = companies.find((entry) => entry.id === item.companyId);
      return `${company?.name ?? "Unidade"}, ${item.name}, ${item.schedule}`;
    });
    return [...rows, ...rows];
  }, [classes, companies]);

  function showSport(name: string) {
    const next = segmentGallery.find((item) => item.name === name);
    if (next) setSport(next);
  }

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden md:min-h-[92vh]">
        <div className="relative h-[46vh] min-h-72 md:absolute md:inset-0 md:h-auto md:min-h-0">
          <SportPhoto
            key={sport.photo}
            src={sport.name === "Crossfit" ? photos.hero : sport.photo}
            alt={sport.name}
            className={`hero-photo hero-drift absolute inset-0 ${sport.name === "Natação" ? "hero-photo-swim" : ""}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/30 md:hidden" />
          <div className="hero-scrim absolute inset-0 hidden md:block" />
        </div>
        <SiteHeader />
        <div className="relative mx-auto flex max-w-6xl flex-col justify-end px-4 pb-12 pt-6 md:min-h-[92vh] md:pb-16 md:pt-28">
          <h1 className="max-w-3xl font-display text-6xl leading-[0.9] md:text-8xl">
            A operação da academia com a marca dela no centro
          </h1>
          <p className="mt-5 min-h-14 max-w-xl text-lg text-white/85">{sport.line}</p>
          <PassGroup apply={showSport} className="pass-preview mt-5 flex gap-2 overflow-x-auto pb-1">
            {segmentGallery.map((item) => (
              <button
                key={item.name}
                type="button"
                data-preview={item.name}
                className="sport-chip shrink-0"
                aria-pressed={sport.name === item.name}
                onPointerEnter={() => showSport(item.name)}
                onFocus={() => showSport(item.name)}
              >
                {item.name}
              </button>
            ))}
          </PassGroup>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/cadastro" className={`${buttonClass} bg-primary text-primary-foreground`}>
              Criar empresa
            </Link>
            <Link href="/login?perfil=empresa" className={`${buttonClass} border border-white/40 bg-black/40`}>
              Entrar como empresa
            </Link>
            <Link href="/login?perfil=professor" className={`${buttonClass} border border-white/40 bg-black/40`}>
              Entrar como professor
            </Link>
            <Link href="/login?perfil=aluno" className={`${buttonClass} border border-white/40 bg-black/40`}>
              Entrar como aluno
            </Link>
          </div>
        </div>
        <div className="lane-rule relative" />
      </section>

      <section className="scroll-mt-20 border-b border-border">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="font-display text-5xl">Três ambientes, a mesma unidade</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            A empresa opera o painel. O professor monta a aula. O aluno vê o treino, a cobrança e o suporte.
          </p>
          <div className="mt-8 grid gap-3 md:grid-cols-3">
            <Link href="/login?perfil=empresa" className="photo-zoom relative min-h-72 overflow-hidden">
              <SportPhoto src={photos.treino} alt="Equipe da academia no painel" className="absolute inset-0" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              <div className="relative flex min-h-72 flex-col justify-end p-5">
                <h3 className="font-display text-4xl">Empresa</h3>
                <p className="mt-1 text-sm text-white/80">CRM, clientes, financeiro, eventos e disparos.</p>
                <span className="mt-4 text-sm text-primary">Entrar no painel</span>
              </div>
            </Link>
            <Link href="/login?perfil=professor" className="photo-zoom relative min-h-72 overflow-hidden">
              <SportPhoto src={photos.personal} alt="Professor acompanhando a turma" className="absolute inset-0" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              <div className="relative flex min-h-72 flex-col justify-end p-5">
                <h3 className="font-display text-4xl">Professor</h3>
                <p className="mt-1 text-sm text-white/80">Turmas, alunos e aulas publicadas para a turma.</p>
                <span className="mt-4 text-sm text-primary">Entrar como professor</span>
              </div>
            </Link>
            <Link href="/login?perfil=aluno" className="photo-zoom relative min-h-72 overflow-hidden">
              <SportPhoto src={photos.crossfit} alt="Aluno no treino" className="absolute inset-0" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              <div className="relative flex min-h-72 flex-col justify-end p-5">
                <h3 className="font-display text-4xl">Aluno</h3>
                <p className="mt-1 text-sm text-white/80">Plano, treino da semana, cobranças e suporte.</p>
                <span className="mt-4 text-sm text-primary">Entrar como aluno</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {ticker.map((item, index) => (
            <span key={`${item}-${index}`} className="text-sm text-muted-foreground">
              {item}
            </span>
          ))}
        </div>
      </div>

      <main>
        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="font-display text-5xl">Feito para o chão de treino</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Passe o mouse ou o dedo em um esporte. A foto e o texto do topo mudam com a modalidade.
          </p>
          <PassGroup apply={showSport} className="pass-preview mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {segmentGallery.map((item, index) => (
              <div
                key={item.name}
                data-preview={item.name}
                tabIndex={0}
                onPointerEnter={() => showSport(item.name)}
                onFocus={() => showSport(item.name)}
                className={`photo-zoom relative overflow-hidden text-left ${index === 0 || index === 5 ? "sm:col-span-2 min-h-64" : "min-h-52"} ${index === 6 ? "sm:col-span-2 lg:col-span-4 min-h-56" : ""} ${sport.name === item.name ? "outline outline-2 outline-primary" : ""}`}
              >
                <SportPhoto src={item.photo} alt={item.name} className="absolute inset-0" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                <div className="relative flex h-full min-h-52 flex-col justify-end p-4">
                  <h3 className="font-display text-3xl">{item.name}</h3>
                  <p className="text-sm text-white/80">{item.line}</p>
                </div>
              </div>
            ))}
          </PassGroup>
        </section>

        <section className="border-y border-border bg-black">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="photo-zoom relative min-h-80 overflow-hidden">
              <SportPhoto src={activeModule.photo} alt={activeModule.title} className="absolute inset-0" />
            </div>
            <div>
              <h2 className="font-display text-5xl">O que a empresa opera daqui</h2>
              <PassGroup apply={setModuleTitle} className="pass-preview mt-6 space-y-2">
                {modules.map((item) => {
                  const active = item.title === activeModule.title;
                  return (
                    <div
                      key={item.title}
                      data-preview={item.title}
                      tabIndex={0}
                      onPointerEnter={() => setModuleTitle(item.title)}
                      onFocus={() => setModuleTitle(item.title)}
                      className={`block w-full border-l-2 py-3 pl-4 text-left ${active ? "border-primary bg-white/5" : "border-border"}`}
                    >
                      <h3 className="font-display text-2xl">{item.title}</h3>
                      {active ? <p className="mt-1 max-w-xl text-sm text-muted-foreground">{item.body}</p> : null}
                    </div>
                  );
                })}
              </PassGroup>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="font-display text-5xl">Empresas de demonstração</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Passe o mouse ou o dedo em uma unidade. A prévia troca foto, cor e texto. O botão abre a página pública.
          </p>
          {activeCompany ? (
            <div className="mt-8 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="relative min-h-80 overflow-hidden">
                <SportPhoto src={activeCompany.photo} alt={activeCompany.name} className="absolute inset-0" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/25" />
                <div className="relative flex min-h-80 flex-col justify-end p-6">
                  <span
                    className="grid size-12 place-items-center font-display text-2xl text-black"
                    style={{ background: activeCompany.primary }}
                  >
                    {activeCompany.logoText}
                  </span>
                  <h3 className="mt-4 font-display text-5xl">{activeCompany.name}</h3>
                  <p className="mt-2 max-w-lg text-white/85">{activeCompany.about}</p>
                  <Link
                    href={`/e/${activeCompany.slug}`}
                    className="mt-5 inline-flex min-h-11 w-fit items-center px-5 text-sm font-semibold text-black"
                    style={{ background: activeCompany.primary }}
                  >
                    Abrir página pública
                  </Link>
                </div>
              </div>
              <PassGroup apply={setCompanyId} className="pass-preview grid gap-3">
                {companies.map((company) => (
                  <div
                    key={company.id}
                    data-preview={company.id}
                    tabIndex={0}
                    onPointerEnter={() => setCompanyId(company.id)}
                    onFocus={() => setCompanyId(company.id)}
                    className={`flex items-center gap-3 border p-3 text-left ${company.id === activeCompany.id ? "border-primary" : "border-border"}`}
                  >
                    <span className="relative h-16 w-20 shrink-0 overflow-hidden">
                      <SportPhoto src={company.photo} alt="" />
                    </span>
                    <span>
                      <span className="block font-display text-2xl leading-none">{company.name}</span>
                      <span className="text-sm text-muted-foreground">
                        {company.segment} em {company.city}
                      </span>
                    </span>
                  </div>
                ))}
              </PassGroup>
            </div>
          ) : null}
        </section>

        <section className="relative overflow-hidden">
          <SportPhoto src={photos.evento} alt="Atletas depois de uma prova" className="absolute inset-0" />
          <div className="absolute inset-0 bg-black/70" />
          <div className="relative mx-auto flex max-w-6xl flex-col gap-4 px-4 py-20 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-display text-5xl">Do cadastro da empresa ao treino do aluno</h2>
              <p className="mt-3 max-w-xl text-white/80">
                Crie a unidade, publique a página, receba a matrícula e acompanhe o aluno na área dele. Os dados desta versão ficam no navegador.
              </p>
            </div>
            <Link href="/cadastro" className={`${buttonClass} bg-primary text-primary-foreground`}>
              Começar cadastro
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
