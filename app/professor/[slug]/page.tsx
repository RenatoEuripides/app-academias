"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CompanyGuard } from "@/components/guard";
import { CompanyTheme } from "@/components/company-theme";
import { SportPhoto } from "@/components/sport-photo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppStore, useCompany, useSessionUser } from "@/lib/store";

export default function ProfessorPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const user = useSessionUser();
  const logout = useAppStore((state) => state.logout);
  const classes = useAppStore((state) => state.classes);
  const students = useAppStore((state) => state.students);
  const workouts = useAppStore((state) => state.workouts);
  const addWorkout = useAppStore((state) => state.addWorkout);
  const [title, setTitle] = useState("");
  const [classId, setClassId] = useState("");
  const company = useCompany(params.slug);
  const companyClasses = classes.filter((item) => item.companyId === company?.id);
  const companyWorkouts = workouts.filter((item) => item.companyId === company?.id);

  return (
    <CompanyGuard slug={params.slug} allow={["professor", "dono", "gestor"]}>
      {company ? (
          <CompanyTheme company={company}>
            <div className="min-h-screen">
              <div className="relative min-h-52 overflow-hidden">
                <SportPhoto src={company.photo} alt={company.name} className="absolute inset-0" />
                <div className="absolute inset-0 bg-black/55" />
                <div className="relative mx-auto flex min-h-52 max-w-4xl items-end justify-between px-4 py-6">
                  <div>
                    <p className="text-sm text-primary">Área do professor</p>
                    <h1 className="font-display text-5xl">{company.name}</h1>
                    <p className="text-sm text-white/80">{user?.name}</p>
                  </div>
                  <Button variant="outline" onClick={() => { logout(); router.push("/login"); }}>Sair</Button>
                </div>
              </div>
              <div className="mx-auto max-w-4xl px-4 py-6">
                <form
                  className="grid gap-2 border border-border p-4 md:grid-cols-[1fr_1fr_auto]"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (!title || !user) return;
                    addWorkout({
                      companyId: company.id,
                      coachId: user.id,
                      classId: classId || companyClasses[0]?.id || "",
                      title,
                      day: "Hoje",
                      blocks: ["Aquecimento", "Bloco principal", "Volta à calma"],
                    });
                    setTitle("");
                  }}
                >
                  <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Nome da aula" />
                  <select className="h-8 border border-input bg-transparent px-2 text-sm" value={classId} onChange={(event) => setClassId(event.target.value)}>
                    <option value="" className="bg-black">Turma</option>
                    {companyClasses.map((item) => (
                      <option key={item.id} value={item.id} className="bg-black">{item.name}</option>
                    ))}
                  </select>
                  <Button type="submit">Montar aula</Button>
                </form>
                <div className="mt-6 space-y-3">
                  {companyWorkouts.map((workout) => (
                    <article key={workout.id} className="border border-border p-4">
                      <p className="font-display text-3xl">{workout.title}</p>
                      <p className="text-sm text-muted-foreground">{workout.day}</p>
                      <ul className="mt-2 list-disc pl-5 text-sm">
                        {workout.blocks.map((block) => (
                          <li key={block}>{block}</li>
                        ))}
                      </ul>
                      <p className="mt-2 text-sm">
                        Alunos da turma: {students.filter((student) => student.classId === workout.classId).map((student) => student.name).join(", ") || "nenhum"}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </CompanyTheme>
      ) : null}
    </CompanyGuard>
  );
}
