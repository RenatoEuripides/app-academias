"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { coachClasses, coachPlans, coachStudents, coachWorkouts } from "@/lib/coach";
import { useAppStore, useCompany, useSessionUser } from "@/lib/store";

export default function ProfessorHomePage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const user = useSessionUser();
  const classes = useAppStore((state) => state.classes).filter((item) => item.companyId === company?.id);
  const students = useAppStore((state) => state.students).filter((item) => item.companyId === company?.id);
  const workouts = useAppStore((state) => state.workouts).filter((item) => item.companyId === company?.id);
  const workoutPlans = useAppStore((state) => state.workoutPlans).filter((item) => item.companyId === company?.id);

  if (!company) return null;

  const myClasses = coachClasses(user, classes);
  const myStudents = coachStudents(myClasses, students);
  const myWorkouts = coachWorkouts(myClasses, workouts);
  const myPlans = coachPlans(user, workoutPlans);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="border border-border p-4">
          <p className="text-sm text-muted-foreground">Turmas</p>
          <p className="font-display text-4xl text-primary">{myClasses.length}</p>
        </div>
        <div className="border border-border p-4">
          <p className="text-sm text-muted-foreground">Alunos</p>
          <p className="font-display text-4xl text-primary">{myStudents.length}</p>
        </div>
        <div className="border border-border p-4">
          <p className="text-sm text-muted-foreground">Aulas publicadas</p>
          <p className="font-display text-4xl text-primary">{myWorkouts.length}</p>
        </div>
      </div>

      <section>
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-4xl">Turmas vinculadas</h2>
          <Link href={`/professor/${company.slug}/turmas`} className="text-sm text-primary">
            Ver turmas
          </Link>
        </div>
        <div className="mt-3 space-y-2">
          {myClasses.length === 0 ? <p className="text-sm text-muted-foreground">Nenhuma turma vinculada a este professor.</p> : null}
          {myClasses.map((item) => (
            <div key={item.id} className="border border-border p-3">
              <p className="font-medium">{item.name}</p>
              <p className="text-sm text-muted-foreground">
                {item.schedule}. {myStudents.filter((student) => student.classId === item.id).length} alunos
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-4xl">Últimas aulas</h2>
          <Link href={`/professor/${company.slug}/aulas`} className="text-sm text-primary">
            Montar aula
          </Link>
        </div>
        <div className="mt-3 space-y-2">
          {myWorkouts.length === 0 ? <p className="text-sm text-muted-foreground">Nenhuma aula publicada ainda.</p> : null}
          {myWorkouts.map((workout) => (
            <div key={workout.id} className="border border-border p-3">
              <p className="font-display text-2xl">{workout.title}</p>
              <p className="text-sm text-muted-foreground">
                {workout.day}, {myClasses.find((item) => item.id === workout.classId)?.name}
              </p>
            </div>
          ))}
        </div>
      </section>

      {myPlans.length > 0 ? (
        <section>
          <h2 className="font-display text-4xl">Plano de treino</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {myPlans.map((plan) => (
              <div key={plan.id} className="border border-border p-4">
                <p className="font-display text-2xl">{plan.name}</p>
                <p className="text-sm text-muted-foreground">{plan.focus}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
