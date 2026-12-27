"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAppStore, useCompany, useSessionUser } from "@/lib/store";
import type { SupportTicket } from "@/lib/types";

export default function AlunoSuportePage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const user = useSessionUser();
  const students = useAppStore((state) => state.students);
  const tickets = useAppStore((state) => state.tickets);
  const createTicket = useAppStore((state) => state.createTicket);
  const replyTicket = useAppStore((state) => state.replyTicket);
  const student = students.find((item) => item.companyId === company?.id && item.email === user?.email);
  const myTickets = tickets.filter((ticket) => ticket.companyId === company?.id && ticket.requesterEmail === user?.email);
  const [subject, setSubject] = useState("");
  const [text, setText] = useState("");
  const [category, setCategory] = useState<SupportTicket["category"]>("treino");
  const [reply, setReply] = useState("");
  const [activeId, setActiveId] = useState("");
  const active = myTickets.find((ticket) => ticket.id === activeId) ?? myTickets[0];

  if (!company) return null;

  return (
    <div>
      <h2 className="font-display text-4xl">Suporte</h2>
      <p className="mt-1 text-sm text-muted-foreground">Abra um chamado para a empresa. A resposta aparece aqui.</p>
      <form
        className="mt-3 grid gap-2 border border-border p-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!subject || !text || !user) return;
          const ticket = createTicket({
            companyId: company.id,
            studentId: student?.id,
            requesterName: student?.name ?? user.name,
            requesterEmail: user.email,
            subject,
            category,
            priority: "normal",
            text,
          });
          setActiveId(ticket.id);
          setSubject("");
          setText("");
          toast.success("Chamado aberto.");
        }}
      >
        <Input value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="Assunto" />
        <select
          className="h-8 border border-input bg-transparent px-2 text-sm"
          value={category}
          onChange={(event) => setCategory(event.target.value as SupportTicket["category"])}
        >
          <option value="treino" className="bg-white text-black">
            Treino
          </option>
          <option value="pagamento" className="bg-white text-black">
            Pagamento
          </option>
          <option value="matricula" className="bg-white text-black">
            Matrícula
          </option>
          <option value="outro" className="bg-white text-black">
            Outro
          </option>
        </select>
        <Textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="Conte o que precisa" />
        <Button type="submit">Abrir chamado</Button>
      </form>
      <div className="mt-4 grid gap-3 md:grid-cols-[220px_1fr]">
        <div className="space-y-2">
          {myTickets.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum chamado aberto.</p> : null}
          {myTickets.map((ticket) => (
            <button
              key={ticket.id}
              type="button"
              onClick={() => setActiveId(ticket.id)}
              className={`w-full border px-3 py-2 text-left text-sm ${active?.id === ticket.id ? "border-primary" : "border-border"}`}
            >
              {ticket.subject}
            </button>
          ))}
        </div>
        {active ? (
          <div className="border border-border p-4">
            <p className="text-sm text-muted-foreground">{active.status}</p>
            <div className="mt-3 space-y-2">
              {active.messages.map((message) => (
                <p key={message.id} className="text-sm">
                  <span className="text-muted-foreground">{message.author}: </span>
                  {message.text}
                </p>
              ))}
            </div>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (!reply.trim() || !user) return;
                replyTicket(active.id, { from: "aluno", author: user.name, text: reply.trim() });
                setReply("");
              }}
            >
              <Input value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Responder" />
              <Button type="submit">Enviar</Button>
            </form>
          </div>
        ) : null}
      </div>
    </div>
  );
}
