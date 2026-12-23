"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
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
  const [channel, setChannel] = useState<"email" | "whatsapp">("whatsapp");
  const [audience, setAudience] = useState("Alunos ativos");
  const [body, setBody] = useState("");

  if (!company) return null;

  return (
    <div>
      <h1 className="font-display text-3xl">Disparos</h1>
      <p className="mt-1 text-sm text-muted-foreground">Monte a campanha, escolha o público e dispare. O envio desta versão é simulado.</p>
      <form
        className="mt-5 grid gap-2 border border-border p-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!name.trim() || !body.trim()) return;
          createCampaign({ companyId: company.id, name, channel, audience, body });
          setName("");
          setBody("");
        }}
      >
        <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nome da campanha" />
        <div className="grid gap-2 md:grid-cols-2">
          <select className="h-8 border border-input bg-transparent px-2 text-sm" value={channel} onChange={(event) => setChannel(event.target.value as "email" | "whatsapp")}>
            <option value="whatsapp" className="bg-black">WhatsApp</option>
            <option value="email" className="bg-black">E-mail</option>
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
