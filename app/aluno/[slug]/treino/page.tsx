"use client";

import { useParams } from "next/navigation";
import { useAppStore, useCompany, useSessionUser } from "@/lib/store";

export default function AlunoTreinoPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const user = useSessionUser();
  const students = useAppStore((state) => state.students);
  const workouts = useAppStore((state) => state.workouts);
  const workoutPlans = useAppStore((state) => state.workoutPlans);
  const student = students.find((item) => item.companyId === company?.id && item.email === user?.email);
  const myWorkouts = workouts.filter((item) => item.classId === student?.classId);
  const trainingPlan = workoutPlans.find((item) => item.companyId === company?.id);

  if (!company) return null;

  return (
    <div>
      <h2 className="font-display text-4xl">Treino</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {trainingPlan ? `${trainingPlan.name}. ${trainingPlan.focus}` : "A empresa ainda não definiu o plano de treino."}
      </p>
      <div className="mt-4 space-y-3">
        {myWorkouts.length === 0 ? <p className="text-sm text-muted-foreground">O professor ainda não publicou o treino desta turma.</p> : null}
        {myWorkouts.map((workout) => (
          <article key={workout.id} className="border border-border p-4">
            <p className="font-display text-3xl">{workout.title}</p>
            <p className="text-sm text-muted-foreground">{workout.day}</p>
            <ul className="mt-2 list-disc pl-5 text-sm">
              {workout.blocks.map((block) => (
                <li key={block}>{block}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
