"use client";

import { useMemo, useState } from "react";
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

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden md:min-h-[92vh]">
        <div className="relative h-[46vh] min-h-72 md:absolute md:inset-0 md:h-auto md:min-h-0">
          <SportPhoto
            key={sport.photo}
            src={sport.name === "Crossfit" ? photos.hero : sport.photo}
            alt={sport.name}
            className="hero-photo hero-drift absolute inset-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/30 md:hidden" />
          <div className="hero-scrim absolute inset-0 hidden md:block" />
        </div>
        <SiteHeader />
        <div className="relative mx-auto flex max-w-6xl flex-col justify-end px-4 pb-12 pt-6 md:min-h-[92vh] md:pb-16 md:pt-28">
          <h1 className="max-w-3xl font-display text-6xl leading-[0.9] md:text-8xl">
            A operação da academia com a marca dela no centro
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/85">{sport.line}</p>
          <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
            {segmentGallery.map((item) => (
              <button
                key={item.name}
                type="button"
                className="sport-chip shrink-0"
                aria-pressed={sport.name === item.name}
                onClick={() => setSport(item)}
              >
                {item.name}
              </button>
            ))}
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/cadastro" className={`${buttonClass} bg-primary text-primary-foreground`}>
              Criar empresa
            </Link>
            <Link href="/login" className={`${buttonClass} border border-white/40 bg-black/40`}>
              Entrar com conta demo
            </Link>
          </div>
        </div>
        <div className="lane-rule relative" />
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
            Toque em um esporte no topo. A foto e o texto mudam com a modalidade.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {segmentGallery.map((item, index) => (
              <button
                key={item.name}
                type="button"
                onClick={() => {
                  setSport(item);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`photo-zoom relative overflow-hidden text-left ${index === 0 || index === 5 ? "sm:col-span-2 min-h-64" : "min-h-52"} ${index === 6 ? "sm:col-span-2 lg:col-span-4 min-h-56" : ""}`}
              >
                <SportPhoto src={item.photo} alt={item.name} className="absolute inset-0" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                <div className="relative flex h-full min-h-52 flex-col justify-end p-4">
                  <h3 className="font-display text-3xl">{item.name}</h3>
                  <p className="text-sm text-white/80">{item.line}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="border-y border-border bg-black">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="photo-zoom relative min-h-80 overflow-hidden">
              <SportPhoto src={activeModule.photo} alt={activeModule.title} className="absolute inset-0" />
            </div>
            <div>
              <h2 className="font-display text-5xl">O que a empresa opera daqui</h2>
              <div className="mt-6 space-y-2">
                {modules.map((item) => {
                  const active = item.title === activeModule.title;
                  return (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => setModuleTitle(item.title)}
                      className={`block w-full border-l-2 py-3 pl-4 text-left ${active ? "border-primary bg-white/5" : "border-border"}`}
                    >
                      <h3 className="font-display text-2xl">{item.title}</h3>
                      {active ? <p className="mt-1 max-w-xl text-sm text-muted-foreground">{item.body}</p> : null}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="font-display text-5xl">Empresas de demonstração</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Escolha uma unidade. A prévia troca foto, cor e texto antes de abrir a página pública.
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
              <div className="grid gap-3">
                {companies.map((company) => (
                  <button
                    key={company.id}
                    type="button"
                    onClick={() => setCompanyId(company.id)}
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
                  </button>
                ))}
              </div>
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
