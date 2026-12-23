"use client";

import { useParams } from "next/navigation";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";

export default function TreinosEmpresaPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const plans = useCompanyItems(useAppStore((state) => state.workoutPlans), company?.id);
  const workouts = useCompanyItems(useAppStore((state) => state.workouts), company?.id);
  const classes = useAppStore((state) => state.classes);

  return (
    <div>
      <h1 className="font-display text-3xl">Treinos</h1>
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {plans.map((plan) => (
          <div key={plan.id} className="border border-border p-4">
            <p className="font-display text-xl">{plan.name}</p>
            <p className="text-sm text-muted-foreground">{plan.focus}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 space-y-3">
        {workouts.map((workout) => (
          <article key={workout.id} className="border border-border p-4">
            <p className="font-display text-xl">{workout.title}</p>
            <p className="text-sm text-muted-foreground">
              {workout.day} · {classes.find((item) => item.id === workout.classId)?.name}
            </p>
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
