"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { coachClasses, coachWorkouts } from "@/lib/coach";
import { useAppStore, useCompany, useSessionUser } from "@/lib/store";

export default function ProfessorWorkoutsPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const user = useSessionUser();
  const classes = useAppStore((state) => state.classes).filter((item) => item.companyId === company?.id);
  const workouts = useAppStore((state) => state.workouts).filter((item) => item.companyId === company?.id);
  const addWorkout = useAppStore((state) => state.addWorkout);
  const updateWorkout = useAppStore((state) => state.updateWorkout);
  const [title, setTitle] = useState("");
  const [day, setDay] = useState("Segunda");
  const [blocks, setBlocks] = useState("Aquecimento\nBloco principal\nVolta à calma");
  const [classId, setClassId] = useState("");

  if (!company) return null;

  const myClasses = coachClasses(user, classes);
  const myWorkouts = coachWorkouts(myClasses, workouts);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-4xl">Aulas</h2>
        <p className="mt-1 text-sm text-muted-foreground">A aula publicada aparece no treino do aluno daquela turma.</p>
      </div>

      <form
        className="grid gap-2 border border-border p-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!title || !user) return;
          const target = classId || myClasses[0]?.id || "";
          if (!target) {
            toast.error("Vincule uma turma antes de publicar a aula.");
            return;
          }
          addWorkout({
            companyId: company.id,
            coachId: user.id,
            classId: target,
            title,
            day,
            blocks: blocks.split("\n").map((item) => item.trim()).filter(Boolean),
          });
          setTitle("");
          setDay("Segunda");
          setBlocks("Aquecimento\nBloco principal\nVolta à calma");
          setClassId("");
          toast.success("Aula publicada.");
        }}
      >
        <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Nome da aula" />
        <Input value={day} onChange={(event) => setDay(event.target.value)} placeholder="Dia" />
        <select className="h-8 border border-input bg-transparent px-2 text-sm" value={classId} onChange={(event) => setClassId(event.target.value)}>
          <option value="" className="bg-black">
            Turma
          </option>
          {myClasses.map((item) => (
            <option key={item.id} value={item.id} className="bg-black">
              {item.name}
            </option>
          ))}
        </select>
        <Textarea value={blocks} onChange={(event) => setBlocks(event.target.value)} placeholder="Um bloco por linha" />
        <Button type="submit">Publicar aula</Button>
      </form>

      <div className="space-y-3">
        {myWorkouts.length === 0 ? <p className="text-sm text-muted-foreground">Nenhuma aula publicada.</p> : null}
        {myWorkouts.map((workout) => (
          <article key={workout.id} className="border border-border p-4">
            <h3 className="font-display text-3xl">{workout.title}</h3>
            <Input
              className="mt-2"
              defaultValue={workout.title}
              aria-label={`Renomear ${workout.title}`}
              placeholder="Renomear aula"
              onBlur={(event) => updateWorkout(workout.id, { title: event.target.value })}
            />
            <p className="mt-2 text-sm text-muted-foreground">
              {workout.day}, {myClasses.find((item) => item.id === workout.classId)?.name}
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
