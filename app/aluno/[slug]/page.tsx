"use client";

import { useParams, useRouter } from "next/navigation";
import { CompanyGuard } from "@/components/guard";
import { CompanyTheme } from "@/components/company-theme";
import { SportPhoto } from "@/components/sport-photo";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/format";
import { useAppStore, useCompany, useSessionUser } from "@/lib/store";

export default function AlunoPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const user = useSessionUser();
  const logout = useAppStore((state) => state.logout);
  const students = useAppStore((state) => state.students);
  const plans = useAppStore((state) => state.plans);
  const classes = useAppStore((state) => state.classes);
  const charges = useAppStore((state) => state.charges);
  const workouts = useAppStore((state) => state.workouts);
  const workoutPlans = useAppStore((state) => state.workoutPlans);
  const company = useCompany(params.slug);
  const student = students.find((item) => item.companyId === company?.id && item.email === user?.email);
  const plan = plans.find((item) => item.id === student?.planId);
  const group = classes.find((item) => item.id === student?.classId);
  const myCharges = charges.filter((item) => item.studentId === student?.id);
  const myWorkouts = workouts.filter((item) => item.classId === student?.classId);
  const trainingPlan = workoutPlans.find((item) => item.companyId === company?.id);

  return (
    <CompanyGuard slug={params.slug} allow={["aluno"]}>
      {company ? (
          <CompanyTheme company={company}>
            <div className="min-h-screen">
              <div className="relative min-h-52 overflow-hidden">
                <SportPhoto src={company.photo} alt={company.name} className="absolute inset-0" />
                <div className="absolute inset-0 bg-black/55" />
                <div className="relative mx-auto flex min-h-52 max-w-4xl items-end justify-between px-4 py-6">
                  <div>
                    <p className="text-sm" style={{ color: company.primary }}>Área do aluno</p>
                    <h1 className="font-display text-5xl">{student?.name ?? user?.name}</h1>
                    <p className="text-sm text-white/80">{company.name}</p>
                  </div>
                  <Button variant="outline" onClick={() => { logout(); router.push("/login"); }}>Sair</Button>
                </div>
              </div>
              <div className="mx-auto max-w-4xl px-4 py-6">
                <div className="grid gap-3 md:grid-cols-3">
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
                    <p className="text-sm text-muted-foreground">Plano de treino</p>
                    <p className="font-display text-3xl">{trainingPlan?.name ?? "Sem plano"}</p>
                    <p className="text-sm">{trainingPlan?.focus}</p>
                  </div>
                </div>
                <section className="mt-6">
                  <h2 className="font-display text-4xl">Treino da semana</h2>
                  <div className="mt-3 space-y-2">
                    {myWorkouts.length === 0 ? (
                      <p className="text-sm text-muted-foreground">O professor ainda não publicou o treino desta turma.</p>
                    ) : null}
                    {myWorkouts.map((workout) => (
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
                <section className="mt-6">
                  <h2 className="font-display text-4xl">Cobranças</h2>
                  <div className="mt-3 space-y-2">
                    {myCharges.map((charge) => (
                      <div key={charge.id} className="flex justify-between border border-border px-3 py-2 text-sm">
                        <span>{charge.description}</span>
                        <span>{money(charge.amount)}, {charge.status}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </CompanyTheme>
      ) : null}
    </CompanyGuard>
  );
}
