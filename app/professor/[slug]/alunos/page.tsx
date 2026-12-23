"use client";

import { useParams } from "next/navigation";
import { coachClasses, coachStudents } from "@/lib/coach";
import { useAppStore, useCompany, useSessionUser } from "@/lib/store";

const statusLabel = {
  ativo: "Ativo",
  inadimplente: "Inadimplente",
  trancado: "Trancado",
};

export default function ProfessorStudentsPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const user = useSessionUser();
  const classes = useAppStore((state) => state.classes).filter((item) => item.companyId === company?.id);
  const students = useAppStore((state) => state.students).filter((item) => item.companyId === company?.id);
  const plans = useAppStore((state) => state.plans).filter((item) => item.companyId === company?.id);

  if (!company) return null;

  const myClasses = coachClasses(user, classes);
  const myStudents = coachStudents(myClasses, students);

  return (
    <div>
      <h2 className="font-display text-4xl">Alunos</h2>
      <p className="mt-1 text-sm text-muted-foreground">Somente os alunos das turmas deste professor.</p>
      <div className="mt-4 space-y-2">
        {myStudents.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum aluno nestas turmas.</p> : null}
        {myStudents.map((student) => {
          const group = myClasses.find((item) => item.id === student.classId);
          const plan = plans.find((item) => item.id === student.planId);
          return (
            <article key={student.id} className="border border-border p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-3xl">{student.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {group?.name ?? "Sem turma"}, {plan?.name ?? "Sem plano"}
                  </p>
                </div>
                <p className="text-sm text-primary">{statusLabel[student.status]}</p>
              </div>
              {student.notes ? <p className="mt-2 text-sm">{student.notes}</p> : null}
            </article>
          );
        })}
      </div>
    </div>
  );
}
