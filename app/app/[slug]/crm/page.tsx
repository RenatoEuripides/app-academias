"use client";

import { useParams } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";
import type { LeadStatus } from "@/lib/types";

const statuses: LeadStatus[] = ["novo", "contato", "negociacao", "matriculado", "ingresso", "perdido"];

export default function CrmPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const leads = useCompanyItems(useAppStore((state) => state.leads), company?.id);
  const updateLeadStatus = useAppStore((state) => state.updateLeadStatus);

  return (
    <div>
      <h1 className="font-display text-3xl">CRM</h1>
      <p className="mt-1 text-sm text-muted-foreground">Leads de matrícula e de eventos desta empresa.</p>
      <div className="mt-5 space-y-3">
        {leads.length === 0 ? <EmptyState title="Nenhum lead ainda" body="Matrículas e compras de ingresso aparecem aqui." /> : null}
        {leads.map((lead) => (
          <div key={lead.id} className="grid gap-3 border border-border p-4 md:grid-cols-[1fr_180px] md:items-center">
            <div>
              <p className="font-medium">{lead.name}</p>
              <p className="text-sm text-muted-foreground">{lead.email} · {lead.origin} · {lead.interest}</p>
            </div>
            <select
              className="h-8 border border-input bg-transparent px-2 text-sm"
              value={lead.status}
              onChange={(event) => updateLeadStatus(lead.id, event.target.value as LeadStatus)}
            >
              {statuses.map((status) => (
                <option key={status} value={status} className="bg-black">{status}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
