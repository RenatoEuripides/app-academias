"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { money } from "@/lib/format";
import { useAppStore, useCompany, useSessionUser } from "@/lib/store";

export default function AlunoHomePage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const user = useSessionUser();
  const students = useAppStore((state) => state.students);
  const plans = useAppStore((state) => state.plans);
  const classes = useAppStore((state) => state.classes);
  const workouts = useAppStore((state) => state.workouts);
  const users = useAppStore((state) => state.users);
  const charges = useAppStore((state) => state.charges);
  const student = students.find((item) => item.companyId === company?.id && item.email === user?.email);
  const plan = plans.find((item) => item.id === student?.planId);
  const group = classes.find((item) => item.id === student?.classId);
  const coach = users.find((item) => item.id === (group?.coachId || student?.coachId));
  const myWorkouts = workouts.filter((item) => item.classId === student?.classId);
  const openCharge = charges.find((item) => item.studentId === student?.id && (item.status === "pendente" || item.status === "atrasado"));

  if (!company) return null;

  return (
    <div className="space-y-6">
      {!student ? <p className="text-sm text-muted-foreground">Esta conta ainda não está ligada a uma ficha de aluno.</p> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="border border-border p-4">
          <p className="text-sm text-muted-foreground">Plano</p>
          <p className="font-display text-3xl">{plan?.name ?? "Sem plano"}</p>
          <p className="text-sm">{plan ? money(plan.price) : ""}</p>
        </div>
        <div className="border border-border p-4">
          <p className="text-sm text-muted-foreground">Turma</p>
          <p className="font-display text-3xl">{group?.name ?? "Sem turma"}</p>
          <p className="text-sm">{group?.schedule}</p>
        </div>
        <div className="border border-border p-4">
          <p className="text-sm text-muted-foreground">Professor</p>
          <p className="font-display text-3xl">{coach?.name ?? "A definir"}</p>
          <p className="text-sm">{coach?.specialty}</p>
        </div>
        <div className="border border-border p-4">
          <p className="text-sm text-muted-foreground">Situação</p>
          <p className="font-display text-3xl">
            {student?.status === "ativo" ? "Ativo" : student?.status === "inadimplente" ? "Inadimplente" : student?.status === "trancado" ? "Trancado" : "Sem ficha"}
          </p>
          <p className="text-sm">{student?.modality}</p>
        </div>
      </div>

      <section>
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-4xl">Treino da turma</h2>
          <Link
            href={`/aluno/${company.slug}/treino`}
            className="text-sm text-foreground underline decoration-2 underline-offset-4"
            style={{ textDecorationColor: company.primary }}
          >
            Ver a semana
          </Link>
        </div>
        <div className="mt-3 space-y-2">
          {myWorkouts.length === 0 ? <p className="text-sm text-muted-foreground">O professor ainda não publicou o treino desta turma.</p> : null}
          {myWorkouts.slice(0, 2).map((workout) => (
            <div key={workout.id} className="border border-border p-4">
              <p className="font-display text-2xl">{workout.title}</p>
              <p className="text-sm text-muted-foreground">{workout.day}</p>
              <ul className="mt-2 list-disc pl-5 text-sm">
                {workout.blocks.map((block) => (
                  <li key={block}>{block}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {openCharge ? (
        <section className="border border-border p-4">
          <h2 className="font-display text-3xl">Cobrança em aberto</h2>
          <p className="mt-2 text-sm">
            {openCharge.description}, {money(openCharge.amount)}, {openCharge.status}
          </p>
          <Link
            href={`/aluno/${company.slug}/cobrancas`}
            className="mt-3 inline-block text-sm text-foreground underline decoration-2 underline-offset-4"
            style={{ textDecorationColor: company.primary }}
          >
            Ver cobranças
          </Link>
        </section>
      ) : null}
    </div>
  );
}
