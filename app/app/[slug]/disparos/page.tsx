"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";

export default function DisparosPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const campaigns = useCompanyItems(useAppStore((state) => state.campaigns), company?.id);
  const createCampaign = useAppStore((state) => state.createCampaign);
  const sendCampaign = useAppStore((state) => state.sendCampaign);
  const [name, setName] = useState("");
  const [channel, setChannel] = useState<"email" | "whatsapp">("whatsapp");

  if (!company) return null;

  return (
    <div>
      <h1 className="font-display text-3xl">Disparos</h1>
      <p className="mt-1 text-sm text-muted-foreground">Campanhas de e-mail e WhatsApp simuladas.</p>
      <form
        className="mt-5 flex flex-col gap-2 border border-border p-4 md:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          if (!name.trim()) return;
          createCampaign({ companyId: company.id, name, channel, audience: "Base atual" });
          setName("");
        }}
      >
        <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nome da campanha" />
        <select className="h-8 border border-input bg-transparent px-2 text-sm" value={channel} onChange={(event) => setChannel(event.target.value as "email" | "whatsapp")}>
          <option value="whatsapp" className="bg-black">WhatsApp</option>
          <option value="email" className="bg-black">E-mail</option>
        </select>
        <Button type="submit">Criar rascunho</Button>
      </form>
      <div className="mt-4 space-y-2">
        {campaigns.map((campaign) => (
          <div key={campaign.id} className="flex items-center justify-between border border-border px-3 py-2">
            <div>
              <p>{campaign.name}</p>
              <p className="text-xs text-muted-foreground">{campaign.channel} · {campaign.audience} · {campaign.status}</p>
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
        ))}
      </div>
    </div>
  );
}
