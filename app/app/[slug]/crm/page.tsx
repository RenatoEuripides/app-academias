"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { BarList } from "@/components/bar-list";
import { StatGrid } from "@/components/stat-grid";
import { pipelineStages, stageLabel } from "@/lib/pipeline";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";
import type { LeadStatus } from "@/lib/types";

export default function CrmPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const leads = useCompanyItems(useAppStore((state) => state.leads), company?.id);
  const students = useCompanyItems(useAppStore((state) => state.students), company?.id);
  const updateLead = useAppStore((state) => state.updateLead);
  const [stage, setStage] = useState<LeadStatus | "todos">("todos");

  const funnel = useMemo(() => {
    const studentEmails = new Set(students.map((student) => student.email.toLowerCase()));
    const openLeads = leads.filter((lead) => lead.status !== "cliente" && !studentEmails.has(lead.email.toLowerCase()));
    return pipelineStages.map((item) => ({
      ...item,
      people:
        item.id === "cliente"
          ? [
              ...students.map((student) => ({ id: student.id, name: student.name, detail: student.modality, leadId: "" })),
              ...leads
                .filter((lead) => lead.status === "cliente" && !studentEmails.has(lead.email.toLowerCase()))
                .map((lead) => ({ id: lead.id, name: lead.name, detail: lead.interest, leadId: lead.id })),
            ]
          : openLeads
              .filter((lead) => lead.status === item.id)
              .map((lead) => ({ id: lead.id, name: lead.name, detail: lead.interest, leadId: lead.id })),
    }));
  }, [leads, students]);

  if (!company) return null;

  const total = funnel.reduce((sum, item) => sum + item.people.length, 0);
  const clientes = funnel.find((item) => item.id === "cliente")?.people.length ?? 0;
  const emVenda = total - clientes - (funnel.find((item) => item.id === "perdido")?.people.length ?? 0);
  const conversao = total ? Math.round((clientes / total) * 100) : 0;
  const visible = stage === "todos" ? funnel : funnel.filter((item) => item.id === stage);

  return (
    <div>
      <h1 className="font-display text-3xl">CRM</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Painel do funil. O cadastro do cliente fica em Clientes. Aqui a equipe vê em que etapa cada pessoa está e avança a venda.
      </p>
      <div className="mt-5">
        <StatGrid
          items={[
            { label: "Pessoas no funil", value: String(total) },
            { label: "Em venda", value: String(emVenda) },
            { label: "Clientes", value: String(clientes) },
            { label: "Conversão", value: `${conversao}%` },
            { label: "Lead", value: String(funnel.find((item) => item.id === "lead")?.people.length ?? 0) },
            { label: "Recebeu proposta", value: String(funnel.find((item) => item.id === "proposta")?.people.length ?? 0) },
            { label: "Aguardando contrato", value: String(funnel.find((item) => item.id === "assinatura")?.people.length ?? 0) },
            { label: "Aguardando pagamento", value: String(funnel.find((item) => item.id === "pagamento")?.people.length ?? 0) },
          ]}
        />
      </div>
      <section className="mt-5 border border-border p-4">
        <h2 className="font-display text-3xl">Etapas da venda</h2>
        <div className="mt-4">
          <BarList items={funnel.map((item) => ({ label: item.label, value: item.people.length }))} />
        </div>
      </section>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={`border px-3 py-2 text-sm ${stage === "todos" ? "border-primary" : "border-border"}`} onClick={() => setStage("todos")}>
          Todas
        </button>
        {pipelineStages.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`border px-3 py-2 text-sm ${stage === item.id ? "border-primary" : "border-border"}`}
            onClick={() => setStage(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-3 xl:grid-cols-3">
        {visible.map((column) => (
          <section key={column.id} className="border border-border p-3">
            <h2 className="font-display text-2xl">{column.label}</h2>
            <p className="text-sm text-muted-foreground">{column.people.length} pessoas</p>
            <div className="mt-3 space-y-2">
              {column.people.map((person) => (
                <article key={person.id} className="border border-border p-3">
                  <p className="font-medium">{person.name}</p>
                  <p className="text-sm text-muted-foreground">{person.detail || "Sem interesse informado"}</p>
                  {person.leadId ? (
                    <select
                      className="mt-2 h-8 w-full border border-input bg-transparent px-2 text-sm"
                      value={column.id}
                      onChange={(event) => updateLead(person.leadId, { status: event.target.value as LeadStatus })}
                    >
                      {pipelineStages.map((item) => (
                        <option key={item.id} value={item.id} className="bg-black">{item.label}</option>
                      ))}
                    </select>
                  ) : (
                    <Link href={`/app/${company.slug}/clientes`} className="mt-2 inline-block text-sm text-primary">
                      Abrir cadastro
                    </Link>
                  )}
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        Etapa atual de cada contato: {pipelineStages.map((item) => stageLabel(item.id)).join(", ")}.
      </p>
    </div>
  );
}
