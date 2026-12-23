import type { LeadStatus } from "@/lib/types";

export const pipelineStages: { id: LeadStatus; label: string }[] = [
  { id: "lead", label: "Lead" },
  { id: "proposta", label: "Recebeu Proposta" },
  { id: "assinatura", label: "Aguardando Assinatura Contrato" },
  { id: "pagamento", label: "Aguardando Pagamento" },
  { id: "cliente", label: "Cliente" },
  { id: "perdido", label: "Perdido" },
];

export function stageLabel(status: LeadStatus) {
  return pipelineStages.find((item) => item.id === status)?.label ?? status;
}
