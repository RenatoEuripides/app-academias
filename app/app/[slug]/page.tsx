"use client";

import { useParams } from "next/navigation";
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
      <h1 className="font-display text-3xl">Operação de {company.name}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{company.segment} · gateway {company.gateway === "asaas" ? "Asaas" : "Stripe"}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="mt-2 font-display text-3xl text-primary">{stat.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 border border-border p-4">
        <h2 className="font-display text-xl">Próximos eventos</h2>
        <div className="mt-3 space-y-2">
          {events.map((event) => (
            <div key={event.id} className="flex justify-between text-sm">
              <span>{event.name}</span>
              <span className="text-muted-foreground">{event.date}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
