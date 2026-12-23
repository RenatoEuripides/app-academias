"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";
import type { Lead, LeadOrigin, LeadStatus } from "@/lib/types";

const statuses: LeadStatus[] = ["novo", "contato", "negociacao", "matriculado", "ingresso", "perdido"];

export default function CrmPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const leads = useCompanyItems(useAppStore((state) => state.leads), company?.id);
  const plans = useCompanyItems(useAppStore((state) => state.plans), company?.id);
  const classes = useCompanyItems(useAppStore((state) => state.classes), company?.id);
  const createLead = useAppStore((state) => state.createLead);
  const updateLead = useAppStore((state) => state.updateLead);
  const convertLead = useAppStore((state) => state.convertLead);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "todos">("todos");
  const [selectedId, setSelectedId] = useState("");
  const [draft, setDraft] = useState({ name: "", email: "", phone: "", interest: "", origin: "matricula" as LeadOrigin });

  const visible = useMemo(
    () =>
      leads.filter((lead) => {
        const text = `${lead.name} ${lead.email} ${lead.interest}`.toLowerCase();
        return text.includes(query.toLowerCase()) && (statusFilter === "todos" || lead.status === statusFilter);
      }),
    [leads, query, statusFilter],
  );
  const selected = leads.find((lead) => lead.id === selectedId) ?? visible[0];

  if (!company) return null;

  function save(patch: Partial<Lead>) {
    if (!selected) return;
    updateLead(selected.id, patch);
  }

  return (
    <div>
      <h1 className="font-display text-3xl">CRM</h1>
      <p className="mt-1 text-sm text-muted-foreground">Cadastre o lead, atualize o contato e transforme em aluno quando fechar.</p>

      <form
        className="mt-5 grid gap-2 border border-border p-4 md:grid-cols-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (!draft.name || !draft.email) return;
          createLead({ companyId: company.id, ...draft, notes: "", owner: "", nextStep: "Primeiro contato" });
          setDraft({ name: "", email: "", phone: "", interest: "", origin: "matricula" });
          toast.success("Lead cadastrado.");
        }}
      >
        <Input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="Nome" />
        <Input value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} placeholder="E-mail" />
        <Input value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} placeholder="Telefone" />
        <Input value={draft.interest} onChange={(event) => setDraft({ ...draft, interest: event.target.value })} placeholder="Interesse" />
        <Button type="submit">Cadastrar lead</Button>
      </form>

      <div className="mt-4 flex flex-col gap-2 md:flex-row">
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar lead" />
        <select className="h-8 border border-input bg-transparent px-2 text-sm" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as LeadStatus | "todos")}>
          <option value="todos" className="bg-black">Todos os status</option>
          {statuses.map((status) => (
            <option key={status} value={status} className="bg-black">{status}</option>
          ))}
        </select>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-2">
          {visible.length === 0 ? <EmptyState title="Nenhum lead neste filtro" body="Cadastre um lead ou limpe a busca." /> : null}
          {visible.map((lead) => (
            <button
              key={lead.id}
              type="button"
              onClick={() => setSelectedId(lead.id)}
              className={`w-full border p-3 text-left ${selected?.id === lead.id ? "border-primary" : "border-border"}`}
            >
              <p className="font-medium">{lead.name}</p>
              <p className="text-sm text-muted-foreground">{lead.interest || "Sem interesse"}, {lead.status}</p>
            </button>
          ))}
        </div>

        {selected ? (
          <div className="space-y-3 border border-border p-4">
            <h2 className="font-display text-3xl">{selected.name}</h2>
            <Input defaultValue={selected.name} key={`${selected.id}-name`} onBlur={(event) => save({ name: event.target.value })} />
            <Input defaultValue={selected.email} key={`${selected.id}-email`} onBlur={(event) => save({ email: event.target.value })} />
            <Input defaultValue={selected.phone} key={`${selected.id}-phone`} onBlur={(event) => save({ phone: event.target.value })} />
            <Input defaultValue={selected.interest} key={`${selected.id}-interest`} onBlur={(event) => save({ interest: event.target.value })} />
            <Input defaultValue={selected.owner ?? ""} key={`${selected.id}-owner`} placeholder="Responsável" onBlur={(event) => save({ owner: event.target.value })} />
            <Input defaultValue={selected.nextStep ?? ""} key={`${selected.id}-next`} placeholder="Próximo passo" onBlur={(event) => save({ nextStep: event.target.value })} />
            <select className="h-8 w-full border border-input bg-transparent px-2 text-sm" value={selected.status} onChange={(event) => save({ status: event.target.value as LeadStatus })}>
              {statuses.map((status) => (
                <option key={status} value={status} className="bg-black">{status}</option>
              ))}
            </select>
            <Textarea defaultValue={selected.notes ?? ""} key={`${selected.id}-notes`} placeholder="Anotações do atendimento" onBlur={(event) => save({ notes: event.target.value })} />
            <div className="grid gap-2 md:grid-cols-2">
              <select id="crm-plan" className="h-8 border border-input bg-transparent px-2 text-sm" defaultValue={plans[0]?.id}>
                {plans.map((plan) => (
                  <option key={plan.id} value={plan.id} className="bg-black">{plan.name}</option>
                ))}
              </select>
              <select id="crm-class" className="h-8 border border-input bg-transparent px-2 text-sm" defaultValue={classes[0]?.id}>
                {classes.map((item) => (
                  <option key={item.id} value={item.id} className="bg-black">{item.name}</option>
                ))}
              </select>
            </div>
            <Button
              type="button"
              onClick={() => {
                const planId = (document.getElementById("crm-plan") as HTMLSelectElement | null)?.value ?? plans[0]?.id;
                const classId = (document.getElementById("crm-class") as HTMLSelectElement | null)?.value ?? classes[0]?.id;
                if (!planId || !classId) {
                  toast.error("Cadastre um plano e uma turma antes de matricular.");
                  return;
                }
                convertLead(selected.id, { planId, classId, modality: selected.interest || company.modalities[0] || "Treino" });
                toast.success("Lead matriculado. O aluno já aparece em Clientes.");
              }}
            >
              Matricular este lead
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
