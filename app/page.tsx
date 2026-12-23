"use client";

import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SportPhoto } from "@/components/sport-photo";
import { photos, segmentGallery } from "@/lib/photos";
import { useAppStore } from "@/lib/store";

const buttonClass = "inline-flex h-11 items-center px-5 text-sm font-semibold";

const modules = [
  {
    title: "Matrícula pelo link da empresa",
    body: "O aluno preenche dados, modalidade, turma, plano, fidelidade e contrato. O pagamento simulado entra no CRM e no financeiro daquela unidade.",
  },
  {
    title: "Página pública editável",
    body: "Hero, banner, modalidades, horários, planos, depoimentos, galeria e perguntas frequentes. A empresa arrasta os blocos e publica.",
  },
  {
    title: "Eventos com lote e cupom",
    body: "Cada prova tem página própria, lotes gratuitos ou pagos e checkout com a marca de quem organizou.",
  },
  {
    title: "Gestão da unidade",
    body: "Dashboard, clientes, mensagens, disparos de e-mail e WhatsApp, colaboradores e permissões por perfil.",
  },
  {
    title: "Treino para professor e aluno",
    body: "A empresa define o plano mensal. O professor monta a aula. O aluno vê o treino do dia e a semana.",
  },
  {
    title: "Identidade no checkout",
    body: "A empresa escolhe Asaas ou Stripe. A tela de pagamento continua com logo, cores e banner da academia.",
  },
];

export default function HomePage() {
  const companies = useAppStore((state) => state.companies);

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden md:min-h-[92vh]">
        <div className="relative h-[46vh] min-h-72 md:absolute md:inset-0 md:h-auto md:min-h-0">
          <SportPhoto src={photos.hero} alt="Atletas treinando em um box à noite" className="hero-photo absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/30 md:hidden" />
          <div className="hero-scrim absolute inset-0 hidden md:block" />
        </div>
        <SiteHeader />
        <div className="relative mx-auto flex max-w-6xl flex-col justify-end px-4 pb-12 pt-6 md:min-h-[92vh] md:pb-16 md:pt-28">
          <h1 className="max-w-3xl font-display text-6xl leading-[0.9] md:text-8xl">
            A operação da academia com a marca dela no centro
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/85">
            Matrícula, CRM, financeiro, eventos e treinos para academia, estúdio, crossfit, personal, artes marciais, natação e arena.
          </p>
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

      <main>
        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="font-display text-5xl">Feito para o chão de treino</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Cada tipo de espaço esportivo entra com a própria página, as próprias turmas e o próprio checkout. A plataforma fica preta e verde. A empresa pinta o resto.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {segmentGallery.map((item, index) => (
              <article
                key={item.name}
                className={`relative overflow-hidden ${index === 0 || index === 5 ? "sm:col-span-2 min-h-64" : "min-h-52"} ${index === 6 ? "sm:col-span-2 lg:col-span-4 min-h-56" : ""}`}
              >
                <SportPhoto src={item.photo} alt={item.name} className="absolute inset-0" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                <div className="relative flex h-full min-h-52 flex-col justify-end p-4">
                  <h3 className="font-display text-3xl">{item.name}</h3>
                  <p className="text-sm text-white/80">{item.line}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-border bg-black">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="relative min-h-80 overflow-hidden">
              <SportPhoto src={photos.treino} alt="Mãos na barra com magnésio" className="absolute inset-0" />
            </div>
            <div>
              <h2 className="font-display text-5xl">O que a empresa opera daqui</h2>
              <div className="mt-6 space-y-5">
                {modules.map((item) => (
                  <article key={item.title} className="border-l-2 border-primary pl-4">
                    <h3 className="font-display text-2xl">{item.title}</h3>
                    <p className="mt-1 max-w-xl text-sm text-muted-foreground">{item.body}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="font-display text-5xl">Empresas de demonstração</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Abra a página pública de cada unidade. Cores, fotos, modalidades e eventos mudam com a marca.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {companies.map((company) => (
              <Link key={company.id} href={`/e/${company.slug}`} className="group overflow-hidden border border-border bg-card">
                <div className="relative h-52">
                  <SportPhoto src={company.photo} alt={company.name} />
                  <span
                    className="absolute left-3 top-3 grid size-11 place-items-center font-display text-2xl text-black"
                    style={{ background: company.primary }}
                  >
                    {company.logoText}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-display text-3xl">{company.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {company.segment} em {company.city}
                  </p>
                  <p className="mt-2 text-sm">{company.tagline}</p>
                  <p className="mt-3 text-sm text-primary">Abrir página pública</p>
                </div>
              </Link>
            ))}
          </div>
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
