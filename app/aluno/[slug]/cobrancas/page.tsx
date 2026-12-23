"use client";

import { useParams } from "next/navigation";
import { money } from "@/lib/format";
import { useAppStore, useCompany, useSessionUser } from "@/lib/store";

export default function AlunoCobrancasPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const user = useSessionUser();
  const students = useAppStore((state) => state.students);
  const charges = useAppStore((state) => state.charges);
  const student = students.find((item) => item.companyId === company?.id && item.email === user?.email);
  const myCharges = charges.filter((item) => item.studentId === student?.id);

  if (!company) return null;

  return (
    <div>
      <h2 className="font-display text-4xl">Cobranças</h2>
      <p className="mt-1 text-sm text-muted-foreground">Mensalidades e pagamentos desta matrícula.</p>
      <div className="mt-4 space-y-2">
        {myCharges.length === 0 ? <p className="text-sm text-muted-foreground">Nenhuma cobrança nesta matrícula.</p> : null}
        {myCharges.map((charge) => (
          <div key={charge.id} className="flex flex-wrap items-center justify-between gap-2 border border-border px-3 py-3 text-sm">
            <span>
              {charge.description}
              <span className="block text-muted-foreground">{charge.dueDate ?? charge.createdAt}</span>
            </span>
            <span>
              {money(charge.amount)}, {charge.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
