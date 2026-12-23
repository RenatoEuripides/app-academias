"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CompanyGuard } from "@/components/guard";
import { CompanyTheme } from "@/components/company-theme";
import { SportPhoto } from "@/components/sport-photo";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { money } from "@/lib/format";
import { useAppStore, useCompany, useSessionUser } from "@/lib/store";
import type { SupportTicket } from "@/lib/types";

export default function AlunoPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const user = useSessionUser();
  const logout = useAppStore((state) => state.logout);
  const students = useAppStore((state) => state.students);
  const plans = useAppStore((state) => state.plans);
  const classes = useAppStore((state) => state.classes);
  const charges = useAppStore((state) => state.charges);
  const workouts = useAppStore((state) => state.workouts);
  const workoutPlans = useAppStore((state) => state.workoutPlans);
  const users = useAppStore((state) => state.users);
  const tickets = useAppStore((state) => state.tickets);
  const createTicket = useAppStore((state) => state.createTicket);
  const replyTicket = useAppStore((state) => state.replyTicket);
  const company = useCompany(params.slug);
  const student = students.find((item) => item.companyId === company?.id && item.email === user?.email);
  const plan = plans.find((item) => item.id === student?.planId);
  const group = classes.find((item) => item.id === student?.classId);
  const coach = users.find((item) => item.id === (group?.coachId || student?.coachId));
  const myCharges = charges.filter((item) => item.studentId === student?.id);
  const myWorkouts = workouts.filter((item) => item.classId === student?.classId);
  const trainingPlan = workoutPlans.find((item) => item.companyId === company?.id);
  const myTickets = tickets.filter((ticket) => ticket.companyId === company?.id && ticket.requesterEmail === user?.email);
  const [subject, setSubject] = useState("");
  const [text, setText] = useState("");
  const [category, setCategory] = useState<SupportTicket["category"]>("treino");
  const [reply, setReply] = useState("");
  const [activeId, setActiveId] = useState("");
  const active = myTickets.find((ticket) => ticket.id === activeId) ?? myTickets[0];

  return (
    <CompanyGuard slug={params.slug} allow={["aluno"]}>
      {company ? (
        <CompanyTheme company={company}>
          <div className="min-h-screen">
            <div className="relative min-h-52 overflow-hidden">
              <SportPhoto src={company.photo} alt={company.name} className="absolute inset-0" />
              <div className="absolute inset-0 bg-black/55" />
              <div className="relative mx-auto flex min-h-52 max-w-4xl items-end justify-between px-4 py-6">
                <div>
                  <p className="text-sm" style={{ color: company.primary }}>Área do aluno</p>
                  <h1 className="font-display text-5xl">{student?.name ?? user?.name}</h1>
                  <p className="text-sm text-white/80">{company.name}</p>
                </div>
                <Button variant="outline" onClick={() => { logout(); router.push("/login"); }}>Sair</Button>
              </div>
            </div>
            <div className="mx-auto max-w-4xl space-y-6 px-4 py-6">
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                <div className="border border-border p-4">
                  <p className="text-sm text-muted-foreground">Plano</p>
                  <p className="font-display text-3xl">{plan?.name ?? "Sem plano"}</p>
                  <p className="text-sm">{plan ? money(plan.price) : ""}</p>
                </div>
                <div className="border border-border p-4">
                  <p className="text-sm text-muted-foreground">Turma</p>
                  <p className="font-display text-3xl">{group?.name ?? "Sem turma"}</p>
                  <p className="text-sm">{group?.schedule}</p>
                </div>
                <div className="border border-border p-4">
                  <p className="text-sm text-muted-foreground">Professor</p>
                  <p className="font-display text-3xl">{coach?.name ?? "A definir"}</p>
                  <p className="text-sm">{coach?.specialty}</p>
                </div>
                <div className="border border-border p-4">
                  <p className="text-sm text-muted-foreground">Plano de treino</p>
                  <p className="font-display text-3xl">{trainingPlan?.name ?? "Sem plano"}</p>
                  <p className="text-sm">{trainingPlan?.focus}</p>
                </div>
              </div>

              <section>
                <h2 className="font-display text-4xl">Treino da semana</h2>
                <div className="mt-3 space-y-2">
                  {myWorkouts.length === 0 ? <p className="text-sm text-muted-foreground">O professor ainda não publicou o treino desta turma.</p> : null}
                  {myWorkouts.map((workout) => (
                    <div key={workout.id} className="border border-border p-4">
                      <p className="font-display text-2xl">{workout.title}</p>
                      <p className="text-sm text-muted-foreground">{workout.day}</p>
                      <ul className="mt-2 list-disc pl-5 text-sm">
                        {workout.blocks.map((block) => (
                          <li key={block}>{block}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h2 className="font-display text-4xl">Cobranças</h2>
                <div className="mt-3 space-y-2">
                  {myCharges.map((charge) => (
                    <div key={charge.id} className="flex justify-between border border-border px-3 py-2 text-sm">
                      <span>{charge.description}</span>
                      <span>{money(charge.amount)}, {charge.status}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section>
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
                  <select className="h-8 border border-input bg-transparent px-2 text-sm" value={category} onChange={(event) => setCategory(event.target.value as SupportTicket["category"])}>
                    <option value="treino" className="bg-black">Treino</option>
                    <option value="pagamento" className="bg-black">Pagamento</option>
                    <option value="matricula" className="bg-black">Matrícula</option>
                    <option value="outro" className="bg-black">Outro</option>
                  </select>
                  <Textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="Conte o que precisa" />
                  <Button type="submit">Abrir chamado</Button>
                </form>
                <div className="mt-4 grid gap-3 md:grid-cols-[220px_1fr]">
                  <div className="space-y-2">
                    {myTickets.map((ticket) => (
                      <button key={ticket.id} type="button" onClick={() => setActiveId(ticket.id)} className={`w-full border px-3 py-2 text-left text-sm ${active?.id === ticket.id ? "border-primary" : "border-border"}`}>
                        {ticket.subject}
                      </button>
                    ))}
                  </div>
                  {active ? (
                    <div className="border border-border p-4">
                      <p className="text-sm text-muted-foreground">{active.status}</p>
                      <div className="mt-3 space-y-2">
                        {active.messages.map((message) => (
                          <p key={message.id} className="text-sm"><span className="text-muted-foreground">{message.author}: </span>{message.text}</p>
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
              </section>
            </div>
          </div>
        </CompanyTheme>
      ) : null}
    </CompanyGuard>
  );
}
