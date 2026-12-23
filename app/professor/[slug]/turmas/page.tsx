"use client";

import { useParams } from "next/navigation";
import { coachClasses, coachStudents } from "@/lib/coach";
import { useAppStore, useCompany, useSessionUser } from "@/lib/store";

export default function ProfessorClassesPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const user = useSessionUser();
  const classes = useAppStore((state) => state.classes).filter((item) => item.companyId === company?.id);
  const students = useAppStore((state) => state.students).filter((item) => item.companyId === company?.id);

  if (!company) return null;

  const myClasses = coachClasses(user, classes);
  const myStudents = coachStudents(myClasses, students);

  return (
    <div>
      <h2 className="font-display text-4xl">Turmas</h2>
      <p className="mt-1 text-sm text-muted-foreground">Horário, lotação e quem treina em cada turma.</p>
      <div className="mt-4 space-y-3">
        {myClasses.length === 0 ? <p className="text-sm text-muted-foreground">Nenhuma turma vinculada.</p> : null}
        {myClasses.map((item) => {
          const group = myStudents.filter((student) => student.classId === item.id);
          return (
            <article key={item.id} className="border border-border p-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h3 className="font-display text-3xl">{item.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {item.modality}. {item.schedule}
                  </p>
                </div>
                <p className="font-display text-3xl text-primary">
                  {group.length}/{item.capacity}
                </p>
              </div>
              <p className="mt-3 text-sm">{group.map((student) => student.name).join(", ") || "Sem alunos nesta turma."}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
