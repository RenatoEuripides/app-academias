"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { BarList } from "@/components/bar-list";
import { EmptyState } from "@/components/empty-state";
import { StatGrid } from "@/components/stat-grid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany, useSessionUser } from "@/lib/store";
import type { SupportStatus } from "@/lib/types";

export default function SuportePage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const user = useSessionUser();
  const tickets = useCompanyItems(useAppStore((state) => state.tickets), company?.id);
  const replyTicket = useAppStore((state) => state.replyTicket);
  const updateTicket = useAppStore((state) => state.updateTicket);
  const [selectedId, setSelectedId] = useState("");
  const [text, setText] = useState("");
  const selected = tickets.find((ticket) => ticket.id === selectedId) ?? tickets[0];

  if (!company) return null;

  return (
    <div>
      <h1 className="font-display text-3xl">Suporte</h1>
      <p className="mt-1 text-sm text-muted-foreground">Chamados abertos pelos alunos. A equipe responde e muda a situação.</p>
      <div className="mt-5">
        <StatGrid
          items={[
            { label: "Chamados", value: String(tickets.length) },
            { label: "Abertos", value: String(tickets.filter((ticket) => ticket.status === "aberto").length) },
            { label: "Em atendimento", value: String(tickets.filter((ticket) => ticket.status === "em_atendimento").length) },
            { label: "Resolvidos", value: String(tickets.filter((ticket) => ticket.status === "resolvido").length) },
            { label: "Prioridade alta", value: String(tickets.filter((ticket) => ticket.priority === "alta" && ticket.status !== "resolvido").length) },
            { label: "Pagamento", value: String(tickets.filter((ticket) => ticket.category === "pagamento").length) },
          ]}
        />
      </div>
      <section className="mt-5 border border-border p-4">
        <h2 className="font-display text-3xl">Chamados por categoria</h2>
        <div className="mt-4">
          <BarList items={["treino", "pagamento", "matricula", "outro"].map((category) => ({ label: category, value: tickets.filter((ticket) => ticket.category === category).length }))} />
        </div>
      </section>
      <div className="mt-5 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-2">
          {tickets.length === 0 ? <EmptyState title="Nenhum chamado" body="Quando o aluno abrir um pedido na área dele, ele aparece aqui." /> : null}
          {tickets.map((ticket) => (
            <button
              key={ticket.id}
              type="button"
              onClick={() => setSelectedId(ticket.id)}
              className={`w-full border p-3 text-left ${selected?.id === ticket.id ? "border-primary" : "border-border"}`}
            >
              <p className="font-medium">{ticket.subject}</p>
              <p className="text-sm text-muted-foreground">{ticket.requesterName}, {ticket.status}, {ticket.priority}</p>
            </button>
          ))}
        </div>
        {selected ? (
          <div className="border border-border p-4">
            <h2 className="font-display text-3xl">{selected.subject}</h2>
            <p className="text-sm text-muted-foreground">{selected.requesterName}, {selected.category}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <select className="h-8 border border-input bg-transparent px-2 text-sm" value={selected.status} onChange={(event) => updateTicket(selected.id, { status: event.target.value as SupportStatus })}>
                <option value="aberto" className="bg-black">Aberto</option>
                <option value="em_atendimento" className="bg-black">Em atendimento</option>
                <option value="resolvido" className="bg-black">Resolvido</option>
              </select>
              <select className="h-8 border border-input bg-transparent px-2 text-sm" value={selected.priority} onChange={(event) => updateTicket(selected.id, { priority: event.target.value as typeof selected.priority })}>
                <option value="baixa" className="bg-black">Baixa</option>
                <option value="normal" className="bg-black">Normal</option>
                <option value="alta" className="bg-black">Alta</option>
              </select>
            </div>
            <div className="mt-4 space-y-2">
              {selected.messages.map((message) => (
                <div key={message.id} className={`max-w-lg px-3 py-2 text-sm ${message.from === "empresa" ? "ml-auto bg-primary text-primary-foreground" : "bg-secondary"}`}>
                  <p className="text-xs opacity-80">{message.author}</p>
                  <p>{message.text}</p>
                </div>
              ))}
            </div>
            <form
              className="mt-4 flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (!text.trim()) return;
                replyTicket(selected.id, { from: "empresa", author: user?.name ?? "Equipe", text: text.trim() });
                setText("");
                toast.success("Resposta enviada.");
              }}
            >
              <Input value={text} onChange={(event) => setText(event.target.value)} placeholder="Responder o aluno" />
              <Button type="submit">Enviar</Button>
            </form>
          </div>
        ) : null}
      </div>
    </div>
  );
}
