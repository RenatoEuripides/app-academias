"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";

export default function TreinosEmpresaPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const plans = useCompanyItems(useAppStore((state) => state.workoutPlans), company?.id);
  const memberships = useCompanyItems(useAppStore((state) => state.plans), company?.id);
  const workouts = useCompanyItems(useAppStore((state) => state.workouts), company?.id);
  const classes = useCompanyItems(useAppStore((state) => state.classes), company?.id);
  const coaches = useCompanyItems(useAppStore((state) => state.users), company?.id).filter((user) => user.role === "professor");
  const createWorkoutPlan = useAppStore((state) => state.createWorkoutPlan);
  const updateWorkoutPlan = useAppStore((state) => state.updateWorkoutPlan);
  const createPlan = useAppStore((state) => state.createPlan);
  const updatePlan = useAppStore((state) => state.updatePlan);
  const createClass = useAppStore((state) => state.createClass);
  const updateClass = useAppStore((state) => state.updateClass);
  const addWorkout = useAppStore((state) => state.addWorkout);
  const [planName, setPlanName] = useState("");
  const [planPrice, setPlanPrice] = useState("");
  const [className, setClassName] = useState("");
  const [workoutTitle, setWorkoutTitle] = useState("");
  const [trainingName, setTrainingName] = useState("");

  if (!company) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl">Treinos e turmas</h1>
        <p className="mt-1 text-sm text-muted-foreground">A empresa cadastra planos, turmas e o plano de treino. O professor monta a aula na área dele.</p>
      </div>

      <section className="border border-border p-4">
        <h2 className="font-display text-3xl">Planos de matrícula</h2>
        <form
          className="mt-3 flex flex-col gap-2 md:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            if (!planName) return;
            createPlan({ companyId: company.id, name: planName, price: Number(planPrice) || 0, fidelityMonths: 0, description: "Plano criado pela empresa." });
            setPlanName("");
            setPlanPrice("");
            toast.success("Plano criado.");
          }}
        >
          <Input value={planName} onChange={(event) => setPlanName(event.target.value)} placeholder="Nome do plano" />
          <Input value={planPrice} onChange={(event) => setPlanPrice(event.target.value)} placeholder="Valor mensal" />
          <Button type="submit">Criar plano</Button>
        </form>
        <div className="mt-3 space-y-2">
          {memberships.map((plan) => (
            <div key={plan.id} className="grid gap-2 border border-border p-3 md:grid-cols-3">
              <Input defaultValue={plan.name} onBlur={(event) => updatePlan(plan.id, { name: event.target.value })} />
              <Input defaultValue={String(plan.price)} onBlur={(event) => updatePlan(plan.id, { price: Number(event.target.value) || 0 })} />
              <Input defaultValue={plan.description} onBlur={(event) => updatePlan(plan.id, { description: event.target.value })} />
            </div>
          ))}
        </div>
      </section>

      <section className="border border-border p-4">
        <h2 className="font-display text-3xl">Turmas</h2>
        <form
          className="mt-3 flex flex-col gap-2 md:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            if (!className) return;
            createClass({
              companyId: company.id,
              name: className,
              modality: company.modalities[0] ?? "Treino",
              schedule: "A definir",
              coachId: "",
              capacity: 12,
            });
            setClassName("");
            toast.success("Turma criada.");
          }}
        >
          <Input value={className} onChange={(event) => setClassName(event.target.value)} placeholder="Nome da turma" />
          <Button type="submit">Criar turma</Button>
        </form>
        <div className="mt-3 space-y-2">
          {classes.map((item) => (
            <div key={item.id} className="grid gap-2 border border-border p-3 md:grid-cols-4">
              <Input defaultValue={item.name} onBlur={(event) => updateClass(item.id, { name: event.target.value })} />
              <Input defaultValue={item.schedule} onBlur={(event) => updateClass(item.id, { schedule: event.target.value })} />
              <Input defaultValue={String(item.capacity)} onBlur={(event) => updateClass(item.id, { capacity: Number(event.target.value) || 0 })} />
              <select className="h-8 border border-input bg-transparent px-2 text-sm" value={item.coachId} onChange={(event) => updateClass(item.id, { coachId: event.target.value })}>
                <option value="" className="bg-black">Sem professor</option>
                {coaches.map((coach) => (
                  <option key={coach.id} value={coach.id} className="bg-black">{coach.name}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </section>

      <section className="border border-border p-4">
        <h2 className="font-display text-3xl">Planos de treino</h2>
        <form
          className="mt-3 flex flex-col gap-2 md:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            if (!trainingName) return;
            createWorkoutPlan({ companyId: company.id, name: trainingName, monthlyPrice: 0, focus: "Definido pela empresa", coachId: coaches[0]?.id });
            setTrainingName("");
          }}
        >
          <Input value={trainingName} onChange={(event) => setTrainingName(event.target.value)} placeholder="Nome do plano de treino" />
          <Button type="submit">Criar plano de treino</Button>
        </form>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {plans.map((plan) => (
            <div key={plan.id} className="space-y-2 border border-border p-4">
              <Input defaultValue={plan.name} onBlur={(event) => updateWorkoutPlan(plan.id, { name: event.target.value })} />
              <Input defaultValue={plan.focus} onBlur={(event) => updateWorkoutPlan(plan.id, { focus: event.target.value })} />
              <select className="h-8 w-full border border-input bg-transparent px-2 text-sm" value={plan.coachId ?? ""} onChange={(event) => updateWorkoutPlan(plan.id, { coachId: event.target.value })}>
                <option value="" className="bg-black">Sem professor</option>
                {coaches.map((coach) => (
                  <option key={coach.id} value={coach.id} className="bg-black">{coach.name}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </section>

      <section className="border border-border p-4">
        <h2 className="font-display text-3xl">Aulas publicadas</h2>
        <form
          className="mt-3 flex flex-col gap-2 md:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            if (!workoutTitle || !classes[0]) return;
            addWorkout({
              companyId: company.id,
              coachId: coaches[0]?.id ?? "",
              classId: classes[0].id,
              title: workoutTitle,
              day: "Hoje",
              blocks: ["Aquecimento", "Bloco principal", "Volta à calma"],
            });
            setWorkoutTitle("");
          }}
        >
          <Input value={workoutTitle} onChange={(event) => setWorkoutTitle(event.target.value)} placeholder="Nome da aula" />
          <Button type="submit">Publicar aula</Button>
        </form>
        <div className="mt-3 space-y-3">
          {workouts.map((workout) => (
            <article key={workout.id} className="border border-border p-4">
              <p className="font-display text-xl">{workout.title}</p>
              <p className="text-sm text-muted-foreground">
                {workout.day}, {classes.find((item) => item.id === workout.classId)?.name}
              </p>
              <ul className="mt-2 list-disc pl-5 text-sm">
                {workout.blocks.map((block) => (
                  <li key={block}>{block}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
