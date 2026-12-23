"use client";

import { useParams } from "next/navigation";
import { SportPhoto } from "@/components/sport-photo";
import { money } from "@/lib/format";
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

  if (!company) return null;

  const revenue = charges.filter((item) => item.status === "pago" || item.status === "gratuito").reduce((sum, item) => sum + item.amount, 0);
  const overdue = students.filter((item) => item.status === "inadimplente").length;
  const occupancy = classes.length
    ? Math.round((students.length / classes.reduce((sum, item) => sum + item.capacity, 0)) * 100)
    : 0;

  const stats = [
    { label: "Alunos ativos", value: String(students.filter((item) => item.status === "ativo").length) },
    { label: "Receita registrada", value: money(revenue) },
    { label: "Inadimplentes", value: String(overdue) },
    { label: "Leads", value: String(leads.length) },
    { label: "Ocupação", value: `${occupancy}%` },
    { label: "Eventos", value: String(events.length) },
  ];

  return (
    <div>
      <div className="relative mb-6 min-h-44 overflow-hidden">
        <SportPhoto src={company.photo} alt={company.name} className="absolute inset-0" />
        <div className="absolute inset-0 bg-black/55" />
        <div className="relative flex min-h-44 flex-col justify-end p-5">
          <h1 className="font-display text-5xl">Operação de {company.name}</h1>
          <p className="text-sm text-white/80">
            {company.segment} em {company.city}. Gateway {company.gateway === "asaas" ? "Asaas" : "Stripe"}.
          </p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="mt-2 font-display text-4xl text-primary">{stat.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="border border-border p-4">
          <h2 className="font-display text-3xl">Próximos eventos</h2>
          <div className="mt-3 space-y-2">
            {events.map((event) => (
              <div key={event.id} className="flex justify-between text-sm">
                <span>{event.name}</span>
                <span className="text-muted-foreground">{event.date}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="border border-border p-4">
          <h2 className="font-display text-3xl">Turmas da unidade</h2>
          <div className="mt-3 space-y-2">
            {classes.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span>{item.name}</span>
                <span className="text-muted-foreground">{item.schedule}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
