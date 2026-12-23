"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { BarList } from "@/components/bar-list";
import { SportPhoto } from "@/components/sport-photo";
import { money } from "@/lib/format";
import { pipelineStages } from "@/lib/pipeline";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";

export default function DashboardPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const students = useCompanyItems(useAppStore((state) => state.students), company?.id);
  const leads = useCompanyItems(useAppStore((state) => state.leads), company?.id);
  const charges = useCompanyItems(useAppStore((state) => state.charges), company?.id);
  const events = useCompanyItems(useAppStore((state) => state.events), company?.id);
  const classes = useCompanyItems(useAppStore((state) => state.classes), company?.id);
  const tickets = useCompanyItems(useAppStore((state) => state.tickets), company?.id);
  const users = useCompanyItems(useAppStore((state) => state.users), company?.id);

  if (!company) return null;

  const receitas = charges.filter((item) => (item.kind ?? "receita") === "receita");
  const despesas = charges.filter((item) => item.kind === "despesa");
  const recebido = receitas.filter((item) => item.status === "pago" || item.status === "gratuito").reduce((sum, item) => sum + item.amount, 0);
  const aReceber = receitas.filter((item) => item.status === "pendente").reduce((sum, item) => sum + item.amount, 0);
  const atrasado = receitas.filter((item) => item.status === "atrasado").reduce((sum, item) => sum + item.amount, 0);
  const gasto = despesas.reduce((sum, item) => sum + item.amount, 0);
  const ativos = students.filter((item) => item.status === "ativo").length;
  const inadimplentes = students.filter((item) => item.status === "inadimplente");
  const capacidade = classes.reduce((sum, item) => sum + item.capacity, 0);
  const ocupacao = capacidade ? Math.round((students.length / capacidade) * 100) : 0;
  const professores = users.filter((item) => item.role === "professor").length;
  const ticketsAbertos = tickets.filter((item) => item.status !== "resolvido");

  const stats = [
    { label: "Alunos ativos", value: String(ativos) },
    { label: "Recebido", value: money(recebido) },
    { label: "A receber", value: money(aReceber) },
    { label: "Em atraso", value: money(atrasado) },
    { label: "Despesas", value: money(gasto) },
    { label: "Saldo", value: money(recebido - gasto) },
    { label: "Ocupação", value: `${ocupacao}%` },
    { label: "Leads abertos", value: String(leads.filter((item) => item.status !== "cliente" && item.status !== "perdido").length) },
    { label: "Professores", value: String(professores) },
    { label: "Suporte aberto", value: String(ticketsAbertos.length) },
    { label: "Eventos", value: String(events.length) },
    { label: "Ticket médio", value: money(ativos ? Math.round(recebido / Math.max(ativos, 1)) : 0) },
  ];

  return (
    <div>
      <div className="relative mb-6 min-h-44 overflow-hidden">
        <SportPhoto src={company.photo} alt={company.name} className="absolute inset-0" />
        <div className="absolute inset-0 bg-black/55" />
        <div className="relative flex min-h-44 flex-col justify-end p-5">
          <h1 className="font-display text-5xl">Operação de {company.name}</h1>
          <p className="text-sm text-white/80">
            {company.segment} em {company.city}. Os números abaixo mudam quando a equipe lança aluno, cobrança ou atendimento.
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="mt-2 font-display text-4xl text-primary">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <section className="border border-border p-4">
          <h2 className="font-display text-3xl">Receita por situação</h2>
          <div className="mt-4">
            <BarList
              formatValue={money}
              items={[
                { label: "Pago", value: recebido },
                { label: "Pendente", value: aReceber },
                { label: "Atrasado", value: atrasado },
                { label: "Despesa", value: gasto },
              ]}
            />
          </div>
        </section>
        <section className="border border-border p-4">
          <h2 className="font-display text-3xl">Funil do CRM</h2>
          <div className="mt-4">
            <BarList
              items={pipelineStages.map((stage) => ({
                label: stage.label,
                value: stage.id === "cliente" ? students.length : leads.filter((lead) => lead.status === stage.id).length,
              }))}
            />
          </div>
        </section>
        <section className="border border-border p-4">
          <h2 className="font-display text-3xl">Ocupação das turmas</h2>
          <div className="mt-4">
            <BarList
              items={classes.map((item) => {
                const count = students.filter((student) => student.classId === item.id).length;
                const percent = item.capacity ? Math.round((count / item.capacity) * 100) : 0;
                return { label: item.name, value: percent, hint: `${count} de ${item.capacity} alunos` };
              })}
              formatValue={(value) => `${value}%`}
              maxValue={100}
            />
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <section className="border border-border p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-3xl">Inadimplentes</h2>
            <Link href={`/app/${company.slug}/clientes`} className="text-sm text-primary">Abrir clientes</Link>
          </div>
          <div className="mt-3 space-y-2">
            {inadimplentes.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum aluno inadimplente.</p> : null}
            {inadimplentes.map((student) => (
              <p key={student.id} className="text-sm">{student.name}, {student.phone}</p>
            ))}
          </div>
        </section>
        <section className="border border-border p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-3xl">Suporte</h2>
            <Link href={`/app/${company.slug}/suporte`} className="text-sm text-primary">Atender</Link>
          </div>
          <div className="mt-3 space-y-2">
            {ticketsAbertos.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum chamado aberto.</p> : null}
            {ticketsAbertos.map((ticket) => (
              <p key={ticket.id} className="text-sm">{ticket.subject}, {ticket.requesterName}</p>
            ))}
          </div>
        </section>
        <section className="border border-border p-4">
          <h2 className="font-display text-3xl">Próximos eventos</h2>
          <div className="mt-3 space-y-2">
            {events.map((event) => (
              <div key={event.id} className="flex justify-between text-sm">
                <span>{event.name}</span>
                <span className="text-muted-foreground">{event.date}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
