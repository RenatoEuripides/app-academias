"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { BarList } from "@/components/bar-list";
import { StatGrid } from "@/components/stat-grid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { money } from "@/lib/format";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";

export default function PlanosPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const plans = useCompanyItems(useAppStore((state) => state.plans), company?.id);
  const students = useCompanyItems(useAppStore((state) => state.students), company?.id);
  const createPlan = useAppStore((state) => state.createPlan);
  const updatePlan = useAppStore((state) => state.updatePlan);
  const [draft, setDraft] = useState({ name: "", price: "", fidelityMonths: "0", description: "" });

  if (!company) return null;

  const ativos = plans.filter((plan) => plan.active !== false);
  const receitaPrevista = students
    .filter((student) => student.status === "ativo")
    .reduce((sum, student) => sum + (plans.find((plan) => plan.id === student.planId)?.price ?? 0), 0);
  const ticket = plans.length ? Math.round(plans.reduce((sum, plan) => sum + plan.price, 0) / plans.length) : 0;

  return (
    <div>
      <h1 className="font-display text-3xl">Planos</h1>
      <p className="mt-1 text-sm text-muted-foreground">Crie o plano, ajuste valor e fidelidade, e veja quantos alunos estão em cada um.</p>
      <div className="mt-5">
        <StatGrid
          items={[
            { label: "Planos", value: String(plans.length) },
            { label: "Planos ativos", value: String(ativos.length) },
            { label: "Alunos com plano", value: String(students.filter((student) => student.planId).length) },
            { label: "Receita prevista", value: money(receitaPrevista) },
            { label: "Ticket médio do plano", value: money(ticket) },
            { label: "Sem aluno", value: String(plans.filter((plan) => !students.some((student) => student.planId === plan.id)).length) },
          ]}
        />
      </div>
      <section className="mt-5 border border-border p-4">
        <h2 className="font-display text-3xl">Alunos por plano</h2>
        <div className="mt-4">
          <BarList
            items={plans.map((plan) => ({
              label: plan.name,
              value: students.filter((student) => student.planId === plan.id).length,
              hint: money(plan.price),
            }))}
          />
        </div>
      </section>
      <form
        className="mt-5 grid gap-2 border border-border p-4 md:grid-cols-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (!draft.name) return;
          createPlan({
            companyId: company.id,
            name: draft.name,
            price: Number(draft.price) || 0,
            fidelityMonths: Number(draft.fidelityMonths) || 0,
            description: draft.description || "Plano criado pela empresa.",
            active: true,
          });
          setDraft({ name: "", price: "", fidelityMonths: "0", description: "" });
          toast.success("Plano criado.");
        }}
      >
        <Input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="Nome do plano" />
        <Input value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} placeholder="Valor mensal" />
        <Input value={draft.fidelityMonths} onChange={(event) => setDraft({ ...draft, fidelityMonths: event.target.value })} placeholder="Fidelidade em meses" />
        <Input value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} placeholder="Descrição" />
        <Button type="submit">Criar plano</Button>
      </form>
      <div className="mt-4 space-y-3">
        {plans.map((plan) => (
          <article key={plan.id} className="grid gap-2 border border-border p-4 md:grid-cols-5">
            <Input defaultValue={plan.name} onBlur={(event) => updatePlan(plan.id, { name: event.target.value })} />
            <Input defaultValue={String(plan.price)} onBlur={(event) => updatePlan(plan.id, { price: Number(event.target.value) || 0 })} />
            <Input defaultValue={String(plan.fidelityMonths)} onBlur={(event) => updatePlan(plan.id, { fidelityMonths: Number(event.target.value) || 0 })} />
            <Input defaultValue={plan.description} onBlur={(event) => updatePlan(plan.id, { description: event.target.value })} />
            <Button type="button" variant="outline" onClick={() => updatePlan(plan.id, { active: plan.active === false })}>
              {plan.active === false ? "Reativar" : "Desativar"}
            </Button>
            <p className="text-sm text-muted-foreground md:col-span-5">
              {students.filter((student) => student.planId === plan.id).length} alunos, {plan.active === false ? "inativo" : "ativo"}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
