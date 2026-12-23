"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BarList } from "@/components/bar-list";
import { StatGrid } from "@/components/stat-grid";
import { money } from "@/lib/format";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";

export default function ProfessoresPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const users = useCompanyItems(useAppStore((state) => state.users), company?.id);
  const plans = useCompanyItems(useAppStore((state) => state.plans), company?.id);
  const classes = useCompanyItems(useAppStore((state) => state.classes), company?.id);
  const students = useCompanyItems(useAppStore((state) => state.students), company?.id);
  const addCollaborator = useAppStore((state) => state.addCollaborator);
  const updateCollaborator = useAppStore((state) => state.updateCollaborator);
  const updateClass = useAppStore((state) => state.updateClass);
  const coaches = users.filter((user) => user.role === "professor");
  const [selectedId, setSelectedId] = useState("");
  const [draft, setDraft] = useState({ name: "", email: "", phone: "", specialty: "" });
  const selected = coaches.find((coach) => coach.id === selectedId) ?? coaches[0];

  if (!company) return null;

  function togglePlan(planId: string) {
    if (!selected) return;
    const current = selected.planIds ?? [];
    updateCollaborator(selected.id, {
      planIds: current.includes(planId) ? current.filter((id) => id !== planId) : [...current, planId],
    });
  }

  function toggleClass(classId: string) {
    if (!selected) return;
    const assigned = classes.find((item) => item.id === classId)?.coachId === selected.id;
    updateClass(classId, { coachId: assigned ? "" : selected.id });
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Professores</h1>
          <p className="mt-1 text-sm text-muted-foreground">Cadastre o professor, ligue aos planos e às turmas. Ele entra com o e-mail cadastrado.</p>
        </div>
        <Link href={`/professor/${company.slug}`} className="text-sm text-primary">Abrir área do professor</Link>
      </div>
      <div className="mt-5">
        <StatGrid
          items={[
            { label: "Professores", value: String(coaches.length) },
            { label: "Com plano vinculado", value: String(coaches.filter((coach) => (coach.planIds ?? []).length > 0).length) },
            { label: "Turmas com professor", value: String(classes.filter((item) => item.coachId).length) },
            { label: "Turmas sem professor", value: String(classes.filter((item) => !item.coachId).length) },
            { label: "Alunos com professor", value: String(students.filter((student) => student.coachId).length) },
            { label: "Planos da unidade", value: String(plans.length) },
          ]}
        />
      </div>
      <section className="mt-5 border border-border p-4">
        <h2 className="font-display text-3xl">Alunos por professor</h2>
        <div className="mt-4">
          <BarList items={coaches.map((coach) => ({ label: coach.name, value: students.filter((student) => student.coachId === coach.id).length }))} />
        </div>
      </section>

      <form
        className="mt-5 grid gap-2 border border-border p-4 md:grid-cols-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (!draft.name || !draft.email) return;
          addCollaborator({
            companyId: company.id,
            name: draft.name,
            email: draft.email,
            role: "professor",
            title: "Professor",
            phone: draft.phone,
            specialty: draft.specialty,
            planIds: [],
            classIds: [],
          });
          const created = useAppStore.getState().users.find((user) => user.email === draft.email && user.role === "professor");
          if (created) setSelectedId(created.id);
          setDraft({ name: "", email: "", phone: "", specialty: "" });
          toast.success("Professor cadastrado.");
        }}
      >
        <Input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="Nome" />
        <Input value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} placeholder="E-mail de acesso" />
        <Input value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} placeholder="Telefone" />
        <Input value={draft.specialty} onChange={(event) => setDraft({ ...draft, specialty: event.target.value })} placeholder="Especialidade" />
        <Button type="submit">Cadastrar professor</Button>
      </form>

      <div className="mt-4 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-2">
          {coaches.map((coach) => (
            <button
              key={coach.id}
              type="button"
              onClick={() => setSelectedId(coach.id)}
              className={`w-full border p-3 text-left ${selected?.id === coach.id ? "border-primary" : "border-border"}`}
            >
              <p className="font-medium">{coach.name}</p>
              <p className="text-sm text-muted-foreground">{coach.email}</p>
            </button>
          ))}
        </div>
        {selected ? (
          <div className="space-y-4 border border-border p-4">
            <h2 className="font-display text-3xl">{selected.name}</h2>
            <Input defaultValue={selected.name} key={`${selected.id}-name`} onBlur={(event) => updateCollaborator(selected.id, { name: event.target.value })} />
            <Input defaultValue={selected.phone ?? ""} key={`${selected.id}-phone`} placeholder="Telefone" onBlur={(event) => updateCollaborator(selected.id, { phone: event.target.value })} />
            <Input defaultValue={selected.specialty ?? ""} key={`${selected.id}-spec`} placeholder="Especialidade" onBlur={(event) => updateCollaborator(selected.id, { specialty: event.target.value })} />
            <div>
              <p className="text-sm text-muted-foreground">Planos vinculados</p>
              <div className="mt-2 space-y-2">
                {plans.map((plan) => (
                  <label key={plan.id} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={(selected.planIds ?? []).includes(plan.id)} onChange={() => togglePlan(plan.id)} />
                    {plan.name}, {money(plan.price)}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Turmas vinculadas</p>
              <div className="mt-2 space-y-2">
                {classes.map((item) => (
                  <label key={item.id} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={(selected.classIds ?? []).includes(item.id) || item.coachId === selected.id} onChange={() => toggleClass(item.id)} />
                    {item.name}, {item.schedule}
                  </label>
                ))}
              </div>
            </div>
            <p className="text-sm">
              Alunos deste professor: {students.filter((student) => student.coachId === selected.id).map((student) => student.name).join(", ") || "nenhum ainda"}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
