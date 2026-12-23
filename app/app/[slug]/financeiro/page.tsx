"use client";

import { useParams } from "next/navigation";
import { money } from "@/lib/format";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";

export default function FinanceiroPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const charges = useCompanyItems(useAppStore((state) => state.charges), company?.id);
  const students = useAppStore((state) => state.students);
  const leads = useAppStore((state) => state.leads);

  return (
    <div>
      <h1 className="font-display text-3xl">Financeiro</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Cobranças desta empresa. O meio é {company?.gateway === "asaas" ? "Asaas" : "Stripe"}, e o checkout segue a marca da unidade.
      </p>
      <div className="mt-5 overflow-x-auto border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-secondary">
            <tr>
              <th className="px-3 py-2">Descrição</th>
              <th className="px-3 py-2">Cliente</th>
              <th className="px-3 py-2">Valor</th>
              <th className="px-3 py-2">Meio</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Data</th>
            </tr>
          </thead>
          <tbody>
            {charges.map((charge) => (
              <tr key={charge.id} className="border-t border-border">
                <td className="px-3 py-2">{charge.description}</td>
                <td className="px-3 py-2">
                  {students.find((student) => student.id === charge.studentId)?.name
                    ?? leads.find((lead) => lead.id === charge.leadId)?.name
                    ?? "—"}
                </td>
                <td className="px-3 py-2">{money(charge.amount)}</td>
                <td className="px-3 py-2">{charge.method}</td>
                <td className="px-3 py-2">{charge.status}</td>
                <td className="px-3 py-2">{charge.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
