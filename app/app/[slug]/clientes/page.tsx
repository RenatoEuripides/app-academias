"use client";

import { useParams } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { money } from "@/lib/format";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";

export default function ClientesPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const students = useCompanyItems(useAppStore((state) => state.students), company?.id);
  const plans = useAppStore((state) => state.plans);
  const classes = useAppStore((state) => state.classes);

  return (
    <div>
      <h1 className="font-display text-3xl">Clientes</h1>
      <div className="mt-5 space-y-3">
        {students.length === 0 ? <EmptyState title="Nenhum aluno" body="As matrículas públicas entram nesta lista." /> : null}
        {students.map((student) => {
          const plan = plans.find((item) => item.id === student.planId);
          const group = classes.find((item) => item.id === student.classId);
          return (
            <article key={student.id} className="border border-border p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl">{student.name}</h2>
                  <p className="text-sm text-muted-foreground">{student.email} · {student.phone}</p>
                </div>
                <span className="text-sm text-primary">{student.status}</span>
              </div>
              <p className="mt-3 text-sm">
                {student.modality} · {group?.name} · {plan?.name} {plan ? money(plan.price) : ""} · contrato {student.contractSigned ? "assinado" : "pendente"}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
