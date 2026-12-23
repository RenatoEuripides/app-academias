"use client";

import { useState } from "react";
import { SportPhoto } from "@/components/sport-photo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { money } from "@/lib/format";
import type { Company, PaymentMethod } from "@/lib/types";

export function CheckoutPanel({
  company,
  amount,
  title,
  onConfirm,
}: {
  company: Company;
  amount: number;
  title: string;
  onConfirm: (method: PaymentMethod) => void;
}) {
  const [method, setMethod] = useState<PaymentMethod>("pix");
  const gatewayLabel = company.gateway === "asaas" ? "Asaas" : "Stripe";

  return (
    <div className="overflow-hidden border bg-card" style={{ borderColor: company.primary }}>
      <div className="relative h-28">
        <SportPhoto src={company.photo} alt={company.name} />
        <div className="absolute inset-0 bg-black/45" />
      </div>
      <div className="p-5">
        <div className="flex items-center gap-3">
          <span
            className="grid size-11 place-items-center font-display text-2xl text-black"
            style={{ background: company.primary }}
          >
            {company.logoText}
          </span>
          <div>
            <p className="font-display text-2xl leading-none">{company.name}</p>
            <p className="text-sm text-muted-foreground">{title}</p>
          </div>
        </div>
        <p className="mt-5 font-display text-4xl" style={{ color: company.primary }}>
          {amount === 0 ? "Gratuito" : money(amount)}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Meio de pagamento: {gatewayLabel}. Esta tela usa a identidade visual de {company.name}.
        </p>
        {amount > 0 ? (
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button type="button" variant={method === "pix" ? "default" : "outline"} onClick={() => setMethod("pix")}>
              PIX
            </Button>
            <Button type="button" variant={method === "cartao" ? "default" : "outline"} onClick={() => setMethod("cartao")}>
              Cartão
            </Button>
          </div>
        ) : null}
        {amount > 0 && method === "pix" ? (
          <div className="mt-4 border border-dashed border-border p-4 text-center">
            <div className="mx-auto grid size-28 place-items-center border text-xs" style={{ borderColor: company.primary }}>
              QR PIX
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Código copia e cola de demonstração</p>
          </div>
        ) : null}
        {amount > 0 && method === "cartao" ? (
          <div className="mt-4 space-y-2">
            <Label>Número do cartão</Label>
            <Input placeholder="ACCT-000015" />
            <div className="grid grid-cols-2 gap-2">
              <Input placeholder="Validade" />
              <Input placeholder="CVV" />
            </div>
          </div>
        ) : null}
        <Button className="mt-5 w-full" type="button" onClick={() => onConfirm(amount === 0 ? "pix" : method)}>
          {amount === 0 ? "Confirmar inscrição" : "Confirmar pagamento"}
        </Button>
      </div>
    </div>
  );
}
