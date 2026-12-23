"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { CompanyGuard } from "@/components/guard";
import { CompanyTheme } from "@/components/company-theme";
import { SportPhoto } from "@/components/sport-photo";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { money } from "@/lib/format";
import { useAppStore, useCompany, useSessionUser } from "@/lib/store";

export default function ProfessorPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const user = useSessionUser();
  const logout = useAppStore((state) => state.logout);
  const classes = useAppStore((state) => state.classes);
  const students = useAppStore((state) => state.students);
  const workouts = useAppStore((state) => state.workouts);
  const plans = useAppStore((state) => state.plans);
  const workoutPlans = useAppStore((state) => state.workoutPlans);
  const addWorkout = useAppStore((state) => state.addWorkout);
  const updateWorkout = useAppStore((state) => state.updateWorkout);
  const [title, setTitle] = useState("");
  const [day, setDay] = useState("Hoje");
  const [blocks, setBlocks] = useState("Aquecimento\nBloco principal\nVolta à calma");
  const [classId, setClassId] = useState("");
  const company = useCompany(params.slug);

  const myClasses = useMemo(() => {
    if (!company || !user) return [];
    const companyClasses = classes.filter((item) => item.companyId === company.id);
    if (user.role !== "professor") return companyClasses;
    const linked = user.classIds ?? [];
    return companyClasses.filter((item) => item.coachId === user.id || linked.includes(item.id));
  }, [classes, company, user]);

  const myPlans = plans.filter((plan) => plan.companyId === company?.id && (user?.role !== "professor" || (user.planIds ?? []).includes(plan.id)));
  const myTraining = workoutPlans.filter((plan) => plan.companyId === company?.id && (user?.role !== "professor" || plan.coachId === user.id));
  const myStudents = students.filter((student) => student.companyId === company?.id && myClasses.some((item) => item.id === student.classId));
  const myWorkouts = workouts.filter((workout) => workout.companyId === company?.id && myClasses.some((item) => item.id === workout.classId));

  return (
    <CompanyGuard slug={params.slug} allow={["professor", "dono", "gestor"]}>
      {company ? (
        <CompanyTheme company={company}>
          <div className="min-h-screen">
            <div className="relative min-h-52 overflow-hidden">
              <SportPhoto src={company.photo} alt={company.name} className="absolute inset-0" />
              <div className="absolute inset-0 bg-black/55" />
              <div className="relative mx-auto flex min-h-52 max-w-5xl items-end justify-between px-4 py-6">
                <div>
                  <p className="text-sm text-primary">Área do professor</p>
                  <h1 className="font-display text-5xl">{user?.name}</h1>
                  <p className="text-sm text-white/80">{company.name}, {user?.specialty || user?.title}</p>
                </div>
                <div className="flex gap-2">
                  {user?.role !== "professor" ? (
                    <Button variant="outline" onClick={() => router.push(`/app/${company.slug}`)}>Painel</Button>
                  ) : null}
                  <Button variant="outline" onClick={() => { logout(); router.push("/login"); }}>Sair</Button>
                </div>
              </div>
            </div>
            <div className="mx-auto max-w-5xl space-y-6 px-4 py-6">
              <div className="grid gap-3 md:grid-cols-3">
                <div className="border border-border p-4">
                  <p className="text-sm text-muted-foreground">Turmas</p>
                  <p className="font-display text-4xl text-primary">{myClasses.length}</p>
                </div>
                <div className="border border-border p-4">
                  <p className="text-sm text-muted-foreground">Alunos</p>
                  <p className="font-display text-4xl text-primary">{myStudents.length}</p>
                </div>
                <div className="border border-border p-4">
                  <p className="text-sm text-muted-foreground">Planos vinculados</p>
                  <p className="font-display text-4xl text-primary">{myPlans.length}</p>
                </div>
              </div>

              <section>
                <h2 className="font-display text-4xl">Planos e turmas</h2>
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  {myPlans.map((plan) => (
                    <div key={plan.id} className="border border-border p-4">
                      <p className="font-display text-2xl">{plan.name}</p>
                      <p className="text-sm text-muted-foreground">{money(plan.price)}. {plan.description}</p>
                    </div>
                  ))}
                  {myTraining.map((plan) => (
                    <div key={plan.id} className="border border-border p-4">
                      <p className="font-display text-2xl">{plan.name}</p>
                      <p className="text-sm text-muted-foreground">{plan.focus}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 space-y-2">
                  {myClasses.map((item) => (
                    <div key={item.id} className="border border-border p-3 text-sm">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-muted-foreground">{item.schedule}. {myStudents.filter((student) => student.classId === item.id).map((student) => student.name).join(", ") || "sem alunos"}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h2 className="font-display text-4xl">Montar aula</h2>
                <form
                  className="mt-3 grid gap-2 border border-border p-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (!title || !user) return;
                    addWorkout({
                      companyId: company.id,
                      coachId: user.id,
                      classId: classId || myClasses[0]?.id || "",
                      title,
                      day,
                      blocks: blocks.split("\n").map((item) => item.trim()).filter(Boolean),
                    });
                    setTitle("");
                    toast.success("Aula publicada.");
                  }}
                >
                  <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Nome da aula" />
                  <Input value={day} onChange={(event) => setDay(event.target.value)} placeholder="Dia" />
                  <select className="h-8 border border-input bg-transparent px-2 text-sm" value={classId} onChange={(event) => setClassId(event.target.value)}>
                    <option value="" className="bg-black">Turma</option>
                    {myClasses.map((item) => (
                      <option key={item.id} value={item.id} className="bg-black">{item.name}</option>
                    ))}
                  </select>
                  <Textarea value={blocks} onChange={(event) => setBlocks(event.target.value)} placeholder="Um bloco por linha" />
                  <Button type="submit">Publicar aula</Button>
                </form>
              </section>

              <section className="space-y-3">
                {myWorkouts.map((workout) => (
                  <article key={workout.id} className="border border-border p-4">
                    <Input defaultValue={workout.title} onBlur={(event) => updateWorkout(workout.id, { title: event.target.value })} />
                    <p className="mt-2 text-sm text-muted-foreground">{workout.day}, {classes.find((item) => item.id === workout.classId)?.name}</p>
                    <ul className="mt-2 list-disc pl-5 text-sm">
                      {workout.blocks.map((block) => (
                        <li key={block}>{block}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </section>
              <Link href={`/app/${company.slug}/suporte`} className="text-sm text-primary">Ver chamados de suporte</Link>
            </div>
          </div>
        </CompanyTheme>
      ) : null}
    </CompanyGuard>
  );
}
