"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { BarList } from "@/components/bar-list";
import { EmptyState } from "@/components/empty-state";
import { StatGrid } from "@/components/stat-grid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { money } from "@/lib/format";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";
import type { Student } from "@/lib/types";

export default function ClientesPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const students = useCompanyItems(useAppStore((state) => state.students), company?.id);
  const plans = useCompanyItems(useAppStore((state) => state.plans), company?.id);
  const classes = useCompanyItems(useAppStore((state) => state.classes), company?.id);
  const coaches = useCompanyItems(useAppStore((state) => state.users), company?.id).filter((user) => user.role === "professor");
  const charges = useCompanyItems(useAppStore((state) => state.charges), company?.id);
  const leads = useCompanyItems(useAppStore((state) => state.leads), company?.id);
  const createStudent = useAppStore((state) => state.createStudent);
  const updateStudent = useAppStore((state) => state.updateStudent);
  const createLead = useAppStore((state) => state.createLead);
  const updateLead = useAppStore((state) => state.updateLead);
  const [leadDraft, setLeadDraft] = useState({ name: "", email: "", phone: "", interest: "" });
  const [leadId, setLeadId] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Student["status"] | "todos">("todos");
  const [selectedId, setSelectedId] = useState("");
  const [draft, setDraft] = useState({ name: "", email: "", phone: "", document: "" });

  const visible = useMemo(
    () =>
      students.filter((student) => {
        const text = `${student.name} ${student.email} ${student.phone}`.toLowerCase();
        return text.includes(query.toLowerCase()) && (status === "todos" || student.status === status);
      }),
    [query, status, students],
  );
  const selected = students.find((student) => student.id === selectedId) ?? visible[0];

  if (!company) return null;

  function save(patch: Partial<Student>) {
    if (!selected) return;
    updateStudent(selected.id, patch);
  }

  return (
    <div>
      <h1 className="font-display text-3xl">Clientes</h1>
      <p className="mt-1 text-sm text-muted-foreground">Cadastro e edição do cliente. O funil de venda fica no CRM.</p>
      <div className="mt-5">
        <StatGrid
          items={[
            { label: "Clientes", value: String(students.length) },
            { label: "Ativos", value: String(students.filter((student) => student.status === "ativo").length) },
            { label: "Inadimplentes", value: String(students.filter((student) => student.status === "inadimplente").length) },
            { label: "Trancados", value: String(students.filter((student) => student.status === "trancado").length) },
            { label: "Contrato pendente", value: String(students.filter((student) => !student.contractSigned).length) },
            { label: "Contatos no funil", value: String(leads.filter((lead) => lead.status !== "cliente").length) },
          ]}
        />
      </div>
      <section className="mt-5 border border-border p-4">
        <h2 className="font-display text-3xl">Clientes por plano</h2>
        <div className="mt-4">
          <BarList items={plans.map((plan) => ({ label: plan.name, value: students.filter((student) => student.planId === plan.id).length }))} />
        </div>
      </section>

      <form
        className="mt-5 grid gap-2 border border-border p-4 md:grid-cols-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (!draft.name || !draft.email || !plans[0] || !classes[0]) return;
          createStudent({
            companyId: company.id,
            name: draft.name,
            email: draft.email,
            phone: draft.phone,
            document: draft.document,
            birthDate: "",
            modality: classes[0].modality,
            classId: classes[0].id,
            planId: plans[0].id,
            contractSigned: false,
            status: "ativo",
            coachId: coaches[0]?.id,
            notes: "",
          });
          setDraft({ name: "", email: "", phone: "", document: "" });
          toast.success("Aluno cadastrado. Ele já pode entrar com este e-mail.");
        }}
      >
        <Input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="Nome" />
        <Input value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} placeholder="E-mail" />
        <Input value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} placeholder="Telefone" />
        <Input value={draft.document} onChange={(event) => setDraft({ ...draft, document: event.target.value })} placeholder="Documento" />
        <Button type="submit">Cadastrar aluno</Button>
      </form>

      <form
        className="mt-4 grid gap-2 border border-border p-4 md:grid-cols-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (!leadDraft.name || !leadDraft.email) return;
          createLead({ companyId: company.id, ...leadDraft, origin: "matricula", notes: "", owner: "", nextStep: "Primeiro contato" });
          setLeadDraft({ name: "", email: "", phone: "", interest: "" });
          toast.success("Contato cadastrado. Ele entra no CRM como Lead.");
        }}
      >
        <Input value={leadDraft.name} onChange={(event) => setLeadDraft({ ...leadDraft, name: event.target.value })} placeholder="Nome do contato" />
        <Input value={leadDraft.email} onChange={(event) => setLeadDraft({ ...leadDraft, email: event.target.value })} placeholder="E-mail" />
        <Input value={leadDraft.phone} onChange={(event) => setLeadDraft({ ...leadDraft, phone: event.target.value })} placeholder="Telefone" />
        <Input value={leadDraft.interest} onChange={(event) => setLeadDraft({ ...leadDraft, interest: event.target.value })} placeholder="Interesse" />
        <Button type="submit" variant="outline">Cadastrar contato</Button>
      </form>
      <div className="mt-4 grid gap-3 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-2">
          {leads.filter((lead) => lead.status !== "cliente").map((lead) => (
            <button key={lead.id} type="button" onClick={() => setLeadId(lead.id)} className={`w-full border p-3 text-left ${leadId === lead.id ? "border-primary" : "border-border"}`}>
              <p className="font-medium">{lead.name}</p>
              <p className="text-sm text-muted-foreground">{lead.email}</p>
            </button>
          ))}
        </div>
        {leads.find((lead) => lead.id === leadId) ? (
          <div className="space-y-2 border border-border p-4">
            <p className="font-display text-2xl">Cadastro do contato</p>
            <Input defaultValue={leads.find((lead) => lead.id === leadId)?.name} key={`${leadId}-name`} onBlur={(event) => updateLead(leadId, { name: event.target.value })} />
            <Input defaultValue={leads.find((lead) => lead.id === leadId)?.email} key={`${leadId}-email`} onBlur={(event) => updateLead(leadId, { email: event.target.value })} />
            <Input defaultValue={leads.find((lead) => lead.id === leadId)?.phone} key={`${leadId}-phone`} onBlur={(event) => updateLead(leadId, { phone: event.target.value })} />
            <Input defaultValue={leads.find((lead) => lead.id === leadId)?.interest} key={`${leadId}-interest`} onBlur={(event) => updateLead(leadId, { interest: event.target.value })} />
          </div>
        ) : null}
      </div>

      <div className="mt-4 flex flex-col gap-2 md:flex-row">
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar aluno" />
        <select className="h-8 border border-input bg-transparent px-2 text-sm" value={status} onChange={(event) => setStatus(event.target.value as Student["status"] | "todos")}>
          <option value="todos" className="bg-black">Todas as situações</option>
          <option value="ativo" className="bg-black">Ativo</option>
          <option value="inadimplente" className="bg-black">Inadimplente</option>
          <option value="trancado" className="bg-black">Trancado</option>
        </select>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-2">
          {visible.length === 0 ? <EmptyState title="Nenhum aluno" body="Cadastre um aluno ou mude o filtro." /> : null}
          {visible.map((student) => (
            <button
              key={student.id}
              type="button"
              onClick={() => setSelectedId(student.id)}
              className={`w-full border p-3 text-left ${selected?.id === student.id ? "border-primary" : "border-border"}`}
            >
              <p className="font-medium">{student.name}</p>
              <p className="text-sm text-muted-foreground">{student.status}, {plans.find((plan) => plan.id === student.planId)?.name}</p>
            </button>
          ))}
        </div>

        {selected ? (
          <div className="space-y-3 border border-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-3xl">{selected.name}</h2>
              <Link href={`/aluno/${company.slug}`} className="text-sm text-primary">Área do aluno</Link>
            </div>
            <Input defaultValue={selected.name} key={`${selected.id}-name`} onBlur={(event) => save({ name: event.target.value })} />
            <Input defaultValue={selected.email} key={`${selected.id}-email`} onBlur={(event) => save({ email: event.target.value })} />
            <Input defaultValue={selected.phone} key={`${selected.id}-phone`} onBlur={(event) => save({ phone: event.target.value })} />
            <Input defaultValue={selected.document} key={`${selected.id}-doc`} onBlur={(event) => save({ document: event.target.value })} />
            <Input defaultValue={selected.birthDate} key={`${selected.id}-birth`} onBlur={(event) => save({ birthDate: event.target.value })} />
            <Input defaultValue={selected.modality} key={`${selected.id}-mod`} onBlur={(event) => save({ modality: event.target.value })} />
            <select className="h-8 w-full border border-input bg-transparent px-2 text-sm" value={selected.planId} onChange={(event) => save({ planId: event.target.value })}>
              {plans.map((plan) => (
                <option key={plan.id} value={plan.id} className="bg-black">{plan.name}, {money(plan.price)}</option>
              ))}
            </select>
            <select className="h-8 w-full border border-input bg-transparent px-2 text-sm" value={selected.classId} onChange={(event) => save({ classId: event.target.value })}>
              {classes.map((item) => (
                <option key={item.id} value={item.id} className="bg-black">{item.name}</option>
              ))}
            </select>
            <select className="h-8 w-full border border-input bg-transparent px-2 text-sm" value={selected.coachId ?? ""} onChange={(event) => save({ coachId: event.target.value })}>
              <option value="" className="bg-black">Sem professor</option>
              {coaches.map((coach) => (
                <option key={coach.id} value={coach.id} className="bg-black">{coach.name}</option>
              ))}
            </select>
            <select className="h-8 w-full border border-input bg-transparent px-2 text-sm" value={selected.status} onChange={(event) => save({ status: event.target.value as Student["status"] })}>
              <option value="ativo" className="bg-black">Ativo</option>
              <option value="inadimplente" className="bg-black">Inadimplente</option>
              <option value="trancado" className="bg-black">Trancado</option>
            </select>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={selected.contractSigned} onChange={(event) => save({ contractSigned: event.target.checked })} />
              Contrato assinado
            </label>
            <Textarea defaultValue={selected.notes ?? ""} key={`${selected.id}-notes`} onBlur={(event) => save({ notes: event.target.value })} />
            <div>
              <p className="text-sm text-muted-foreground">Cobranças deste aluno</p>
              <div className="mt-2 space-y-1">
                {charges.filter((charge) => charge.studentId === selected.id).map((charge) => (
                  <p key={charge.id} className="text-sm">{charge.description}, {money(charge.amount)}, {charge.status}</p>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
