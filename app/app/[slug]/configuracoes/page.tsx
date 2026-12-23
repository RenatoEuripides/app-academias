"use client";

import { useParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatGrid } from "@/components/stat-grid";
import { useAppStore, useCompany } from "@/lib/store";
import type { Gateway } from "@/lib/types";

export default function ConfiguracoesPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const updateCompany = useAppStore((state) => state.updateCompany);

  if (!company) return null;

  return (
    <div className="max-w-xl">
      <h1 className="font-display text-3xl">Configurações</h1>
      <div className="mt-5">
        <StatGrid
          items={[
            { label: "Modalidades", value: String(company.modalities.length) },
            { label: "Fotos da galeria", value: String(company.gallery.length) },
            { label: "Blocos da página", value: String(company.page.length) },
            { label: "Banco ativo", value: company.gateway === "asaas" ? "Asaas" : "Stripe" },
            { label: "Telefone", value: company.phone ? "Preenchido" : "Pendente" },
            { label: "Endereço", value: company.address ? "Preenchido" : "Pendente" },
          ]}
        />
      </div>
      <div className="mt-5 space-y-3 border border-border p-4">
        <Label>Nome</Label>
        <Input defaultValue={company.name} onBlur={(event) => updateCompany(company.id, { name: event.target.value })} />
        <Label>Cor principal</Label>
        <Input type="color" defaultValue={company.primary} onChange={(event) => updateCompany(company.id, { primary: event.target.value })} />
        <Label>Banner</Label>
        <Input defaultValue={company.bannerLabel} onBlur={(event) => updateCompany(company.id, { bannerLabel: event.target.value })} />
        <Label>Sobre a unidade</Label>
        <Input defaultValue={company.about} onBlur={(event) => updateCompany(company.id, { about: event.target.value })} />
        <Label>Endereço</Label>
        <Input defaultValue={company.address} onBlur={(event) => updateCompany(company.id, { address: event.target.value })} />
        <Label>Telefone</Label>
        <Input defaultValue={company.phone} onBlur={(event) => updateCompany(company.id, { phone: event.target.value })} />
        <Label>Horário</Label>
        <Input defaultValue={company.hours} onBlur={(event) => updateCompany(company.id, { hours: event.target.value })} />
        <Label>Gateway</Label>
        <select
          className="h-8 w-full border border-input bg-transparent px-2 text-sm"
          value={company.gateway}
          onChange={(event) => updateCompany(company.id, { gateway: event.target.value as Gateway })}
        >
          <option value="asaas" className="bg-black">Asaas</option>
          <option value="stripe" className="bg-black">Stripe</option>
        </select>
        <p className="text-sm text-muted-foreground">
          Trocar o gateway não muda a identidade visual do checkout. A tela continua com a marca de {company.name}.
        </p>
        <Button type="button" onClick={() => toast.success("Identidade atualizada.")}>Salvar</Button>
      </div>
    </div>
  );
}
