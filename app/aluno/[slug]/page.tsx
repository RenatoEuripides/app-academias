"use client";

import { useParams, useRouter } from "next/navigation";
import { CompanyGuard } from "@/components/guard";
import { CompanyTheme } from "@/components/company-theme";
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
  const company = useCompany(params.slug);
  const student = students.find((item) => item.companyId === company?.id && item.email === user?.email);
  const plan = plans.find((item) => item.id === student?.planId);
  const group = classes.find((item) => item.id === student?.classId);
  const myCharges = charges.filter((item) => item.studentId === student?.id);
  const myWorkouts = workouts.filter((item) => item.classId === student?.classId);

  return (
    <CompanyGuard slug={params.slug} allow={["aluno"]}>
      {company ? (
          <CompanyTheme company={company}>
            <div className="mx-auto min-h-screen max-w-4xl px-4 py-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm" style={{ color: company.primary }}>Área do aluno</p>
                  <h1 className="font-display text-3xl">{student?.name ?? user?.name}</h1>
                </div>
                <Button variant="outline" onClick={() => { logout(); router.push("/login"); }}>Sair</Button>
              </div>
              <div className="mt-6 grid gap-3 md:grid-cols-3">
                <div className="border border-border p-4">
                  <p className="text-sm text-muted-foreground">Plano</p>
                  <p className="font-display text-xl">{plan?.name ?? "Sem plano"}</p>
                  <p className="text-sm">{plan ? money(plan.price) : ""}</p>
                </div>
                <div className="border border-border p-4">
                  <p className="text-sm text-muted-foreground">Turma</p>
                  <p className="font-display text-xl">{group?.name ?? "Sem turma"}</p>
                  <p className="text-sm">{group?.schedule}</p>
                </div>
                <div className="border border-border p-4">
                  <p className="text-sm text-muted-foreground">Unidade</p>
                  <p className="font-display text-xl">{company.name}</p>
                </div>
              </div>
              <section className="mt-6">
                <h2 className="font-display text-2xl">Treino da semana</h2>
                <div className="mt-3 space-y-2">
                  {myWorkouts.map((workout) => (
                    <div key={workout.id} className="border border-border p-3">
                      <p>{workout.day} · {workout.title}</p>
                      <p className="text-sm text-muted-foreground">{workout.blocks.join(" · ")}</p>
                    </div>
                  ))}
                </div>
              </section>
              <section className="mt-6">
                <h2 className="font-display text-2xl">Cobranças</h2>
                <div className="mt-3 space-y-2">
                  {myCharges.map((charge) => (
                    <div key={charge.id} className="flex justify-between border border-border px-3 py-2 text-sm">
                      <span>{charge.description}</span>
                      <span>{money(charge.amount)} · {charge.status}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </CompanyTheme>
      ) : null}
    </CompanyGuard>
  );
}
