"use client";

import { useState } from "react";
import Link from "next/link";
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
  const createCampaign = useAppStore((state) => state.createCampaign);
  const sendCampaign = useAppStore((state) => state.sendCampaign);
  const updateCampaign = useAppStore((state) => state.updateCampaign);
  const [name, setName] = useState("");
  const [channel, setChannel] = useState<"email" | "whatsapp" | "sms">("whatsapp");
  const [audience, setAudience] = useState("Alunos ativos");
  const [body, setBody] = useState("");

  if (!company) return null;

  const channels = company.channels;
  function channelReady(next: "email" | "whatsapp" | "sms") {
    if (next === "whatsapp") return Boolean(channels?.whatsapp.linked);
    if (next === "email") return Boolean(channels?.email.linked);
    return Boolean(channels?.sms.linked);
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Disparos</h1>
          <p className="mt-1 text-sm text-muted-foreground">Os disparos usam os meios vinculados na mensageria: WhatsApp oficial, e-mail e SMS.</p>
        </div>
        <Link href={`/app/${company.slug}/mensageria`} className="text-sm text-primary">Abrir mensageria</Link>
      </div>
      <div className="mt-5">
        <StatGrid
          items={[
            { label: "Campanhas", value: String(campaigns.length) },
            { label: "Rascunhos", value: String(campaigns.filter((campaign) => campaign.status === "rascunho").length) },
            { label: "Enviadas", value: String(campaigns.filter((campaign) => campaign.status === "enviada").length) },
            { label: "WhatsApp", value: String(campaigns.filter((campaign) => campaign.channel === "whatsapp").length) },
            { label: "E-mail", value: String(campaigns.filter((campaign) => campaign.channel === "email").length) },
            { label: "SMS", value: String(campaigns.filter((campaign) => campaign.channel === "sms").length) },
          ]}
        />
      </div>
      <div className="mt-5">
        <ChannelLinks company={company} />
      </div>
      <form
        className="mt-5 grid gap-2 border border-border p-4"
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
    </div>
  );
}
