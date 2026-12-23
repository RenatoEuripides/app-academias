"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { ChannelLinks } from "@/components/channel-links";
import { StatGrid } from "@/components/stat-grid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";

export default function DisparosPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const campaigns = useCompanyItems(useAppStore((state) => state.campaigns), company?.id);
  const threads = useCompanyItems(useAppStore((state) => state.threads), company?.id);
  const createCampaign = useAppStore((state) => state.createCampaign);
  const sendCampaign = useAppStore((state) => state.sendCampaign);
  const updateCampaign = useAppStore((state) => state.updateCampaign);
  const replyThread = useAppStore((state) => state.replyThread);
  const createThread = useAppStore((state) => state.createThread);
  const [name, setName] = useState("");
  const [channel, setChannel] = useState<"email" | "whatsapp" | "sms">("whatsapp");
  const [audience, setAudience] = useState("Alunos ativos");
  const [body, setBody] = useState("");
  const [activeId, setActiveId] = useState(threads[0]?.id ?? "");
  const [text, setText] = useState("");
  const [draft, setDraft] = useState({ name: "", channel: "whatsapp" as "whatsapp" | "email" | "sms" | "app", text: "" });
  const active = threads.find((thread) => thread.id === activeId) ?? threads[0];

  if (!company) return null;

  const channels = company.channels;
  const linked = [channels?.whatsapp.linked, channels?.email.linked, channels?.sms.linked].filter(Boolean).length;

  function channelReady(next: "email" | "whatsapp" | "sms") {
    if (next === "whatsapp") return Boolean(channels?.whatsapp.linked);
    if (next === "email") return Boolean(channels?.email.linked);
    return Boolean(channels?.sms.linked);
  }

  return (
    <div>
      <h1 className="font-display text-3xl">Disparos</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Conversas e campanhas ficam nesta página. Vincule WhatsApp oficial, e-mail e SMS uma vez e use nos dois.
      </p>
      <div className="mt-5">
        <StatGrid
          items={[
            { label: "Conversas", value: String(threads.length) },
            { label: "Não lidas", value: String(threads.filter((thread) => thread.unread).length) },
            { label: "Campanhas", value: String(campaigns.length) },
            { label: "Enviadas", value: String(campaigns.filter((campaign) => campaign.status === "enviada").length) },
            { label: "Rascunhos", value: String(campaigns.filter((campaign) => campaign.status === "rascunho").length) },
            { label: "Meios vinculados", value: String(linked) },
            { label: "WhatsApp", value: String(campaigns.filter((campaign) => campaign.channel === "whatsapp").length + threads.filter((thread) => thread.channel === "whatsapp").length) },
            { label: "SMS", value: String(campaigns.filter((campaign) => campaign.channel === "sms").length + threads.filter((thread) => thread.channel === "sms").length) },
          ]}
        />
      </div>
      <div className="mt-5">
        <ChannelLinks company={company} />
      </div>

      <section className="mt-6">
        <h2 className="font-display text-3xl">Conversas</h2>
        <form
          className="mt-3 grid gap-2 border border-border p-4 md:grid-cols-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!draft.name || !draft.text) return;
            createThread({ companyId: company.id, name: draft.name, channel: draft.channel, text: draft.text });
            setDraft({ name: "", channel: "whatsapp", text: "" });
          }}
        >
          <Input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="Nome do contato" />
          <select className="h-8 border border-input bg-transparent px-2 text-sm" value={draft.channel} onChange={(event) => setDraft({ ...draft, channel: event.target.value as typeof draft.channel })}>
            <option value="whatsapp" className="bg-black">WhatsApp</option>
            <option value="email" className="bg-black">E-mail</option>
            <option value="sms" className="bg-black">SMS</option>
            <option value="app" className="bg-black">App</option>
          </select>
          <Input value={draft.text} onChange={(event) => setDraft({ ...draft, text: event.target.value })} placeholder="Primeira mensagem" />
          <Button type="submit">Abrir conversa</Button>
        </form>
        <div className="mt-4 grid gap-4 lg:grid-cols-[280px_1fr]">
          <div className="space-y-2">
            {threads.map((thread) => (
              <button
                key={thread.id}
                type="button"
                onClick={() => setActiveId(thread.id)}
                className={`w-full border px-3 py-2 text-left ${active?.id === thread.id ? "border-primary" : "border-border"}`}
              >
                <p className="text-sm">{thread.name}</p>
                <p className="text-xs text-muted-foreground">{thread.channel}, {thread.preview}</p>
              </button>
            ))}
          </div>
          <div className="border border-border p-4">
            {active ? (
              <>
                <h3 className="font-display text-xl">{active.name}</h3>
                <div className="mt-4 space-y-2">
                  {active.messages.map((message) => (
                    <p key={message.id} className={`max-w-md px-3 py-2 text-sm ${message.from === "empresa" ? "ml-auto bg-primary text-primary-foreground" : "bg-secondary"}`}>
                      {message.text}
                    </p>
                  ))}
                </div>
                <form
                  className="mt-4 flex gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (!text.trim()) return;
                    replyThread(active.id, text.trim());
                    setText("");
                  }}
                >
                  <Input value={text} onChange={(event) => setText(event.target.value)} placeholder="Responder" />
                  <Button type="submit">Enviar</Button>
                </form>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Nenhuma conversa nesta empresa.</p>
            )}
          </div>
        </div>
      </section>

      <section className="mt-6">
        <h2 className="font-display text-3xl">Campanhas</h2>
        <form
          className="mt-3 grid gap-2 border border-border p-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!name.trim() || !body.trim()) return;
            if (!channelReady(channel)) {
              toast.error("Vincule este meio antes de criar o disparo.");
              return;
            }
            createCampaign({ companyId: company.id, name, channel, audience, body });
            setName("");
            setBody("");
          }}
        >
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nome da campanha" />
          <div className="grid gap-2 md:grid-cols-2">
            <select className="h-8 border border-input bg-transparent px-2 text-sm" value={channel} onChange={(event) => setChannel(event.target.value as "email" | "whatsapp" | "sms")}>
              <option value="whatsapp" className="bg-black">WhatsApp oficial</option>
              <option value="email" className="bg-black">E-mail</option>
              <option value="sms" className="bg-black">SMS</option>
            </select>
            <select className="h-8 border border-input bg-transparent px-2 text-sm" value={audience} onChange={(event) => setAudience(event.target.value)}>
              <option className="bg-black">Alunos ativos</option>
              <option className="bg-black">Inadimplentes</option>
              <option className="bg-black">Leads novos</option>
              <option className="bg-black">Alunos e leads</option>
            </select>
          </div>
          <Textarea value={body} onChange={(event) => setBody(event.target.value)} placeholder="Texto da mensagem" />
          <Button type="submit">Criar rascunho</Button>
        </form>
        <div className="mt-4 space-y-2">
          {campaigns.map((campaign) => (
            <div key={campaign.id} className="border border-border px-3 py-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p>{campaign.name}</p>
                  <p className="text-xs text-muted-foreground">{campaign.channel}, {campaign.audience}, {campaign.status}</p>
                </div>
                {campaign.status === "rascunho" ? (
                  <Button
                    size="sm"
                    onClick={() => {
                      if (!channelReady(campaign.channel)) {
                        toast.error("Vincule este meio antes de disparar.");
                        return;
                      }
                      sendCampaign(campaign.id);
                      toast.success("Disparo simulado.");
                    }}
                  >
                    Disparar
                  </Button>
                ) : (
                  <span className="text-xs text-primary">{campaign.sentAt}</span>
                )}
              </div>
              {campaign.status === "rascunho" ? (
                <Textarea className="mt-2" defaultValue={campaign.body ?? ""} onBlur={(event) => updateCampaign(campaign.id, { body: event.target.value })} />
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">{campaign.body}</p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
