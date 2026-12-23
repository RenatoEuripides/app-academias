"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/lib/store";
import type { Company } from "@/lib/types";

const emptyChannels = {
  whatsapp: { linked: false, phone: "" },
  email: { linked: false, from: "" },
  sms: { linked: false, sender: "" },
};

export function ChannelLinks({ company }: { company: Company }) {
  const updateCompany = useAppStore((state) => state.updateCompany);
  const channels = company.channels ?? emptyChannels;

  function save(next: NonNullable<Company["channels"]>) {
    updateCompany(company.id, { channels: next });
  }

  return (
    <div className="grid gap-3 lg:grid-cols-3">
      <div className="border border-border p-4">
        <p className="font-display text-2xl">WhatsApp oficial</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {channels.whatsapp.linked ? "API vinculada" : "API ainda não vinculada"}
        </p>
        <Input
          className="mt-3"
          defaultValue={channels.whatsapp.phone}
          placeholder="Número da API"
          onBlur={(event) => save({ ...channels, whatsapp: { ...channels.whatsapp, phone: event.target.value } })}
        />
        <Button
          className="mt-3"
          type="button"
          variant={channels.whatsapp.linked ? "outline" : "default"}
          onClick={() => {
            save({ ...channels, whatsapp: { ...channels.whatsapp, linked: !channels.whatsapp.linked } });
            toast.success(channels.whatsapp.linked ? "WhatsApp desvinculado." : "WhatsApp oficial vinculado.");
          }}
        >
          {channels.whatsapp.linked ? "Desvincular" : "Vincular API"}
        </Button>
      </div>
      <div className="border border-border p-4">
        <p className="font-display text-2xl">E-mail</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {channels.email.linked ? "Disparo por e-mail vinculado" : "E-mail ainda não vinculado"}
        </p>
        <Input
          className="mt-3"
          defaultValue={channels.email.from}
          placeholder="Remetente"
          onBlur={(event) => save({ ...channels, email: { ...channels.email, from: event.target.value } })}
        />
        <Button
          className="mt-3"
          type="button"
          variant={channels.email.linked ? "outline" : "default"}
          onClick={() => {
            save({ ...channels, email: { ...channels.email, linked: !channels.email.linked } });
            toast.success(channels.email.linked ? "E-mail desvinculado." : "E-mail vinculado.");
          }}
        >
          {channels.email.linked ? "Desvincular" : "Vincular e-mail"}
        </Button>
      </div>
      <div className="border border-border p-4">
        <p className="font-display text-2xl">SMS</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {channels.sms.linked ? "Disparo por SMS vinculado" : "SMS ainda não vinculado"}
        </p>
        <Input
          className="mt-3"
          defaultValue={channels.sms.sender}
          placeholder="Remetente do SMS"
          onBlur={(event) => save({ ...channels, sms: { ...channels.sms, sender: event.target.value } })}
        />
        <Button
          className="mt-3"
          type="button"
          variant={channels.sms.linked ? "outline" : "default"}
          onClick={() => {
            save({ ...channels, sms: { ...channels.sms, linked: !channels.sms.linked } });
            toast.success(channels.sms.linked ? "SMS desvinculado." : "SMS vinculado.");
          }}
        >
          {channels.sms.linked ? "Desvincular" : "Vincular SMS"}
        </Button>
      </div>
    </div>
  );
}
