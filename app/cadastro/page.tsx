"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppStore } from "@/lib/store";
import type { Gateway } from "@/lib/types";

const segments = ["Academia", "Estúdio", "Crossfit", "Personal", "Artes marciais", "Natação", "Arena"];

export default function CadastroPage() {
  const router = useRouter();
  const createCompany = useAppStore((state) => state.createCompany);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: "",
    segment: "Academia",
    city: "",
    ownerName: "",
    email: "",
    primary: "#78FF00",
    logoText: "EM",
    bannerLabel: "Matrículas abertas",
    modalities: "Musculação, Funcional",
    gateway: "asaas" as Gateway,
  });

  function update(key: string, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="mx-auto min-h-screen max-w-3xl px-4 py-6">
      <BrandMark />
      <h1 className="mt-8 font-display text-4xl">Criar empresa</h1>
      <p className="mt-2 text-sm text-muted-foreground">Etapa {step} de 3. Os dados ficam salvos neste navegador.</p>
      <div className="mt-6 border border-border bg-card p-5">
        {step === 1 ? (
          <div className="space-y-3">
            <Label>Nome da empresa</Label>
            <Input value={form.name} onChange={(event) => update("name", event.target.value)} />
            <Label>Segmento</Label>
            <select
              className="h-8 w-full border border-input bg-transparent px-2 text-sm"
              value={form.segment}
              onChange={(event) => update("segment", event.target.value)}
            >
              {segments.map((item) => (
                <option key={item} value={item} className="bg-black">
                  {item}
                </option>
              ))}
            </select>
            <Label>Cidade</Label>
            <Input value={form.city} onChange={(event) => update("city", event.target.value)} />
          </div>
        ) : null}
        {step === 2 ? (
          <div className="space-y-3">
            <Label>Seu nome</Label>
            <Input value={form.ownerName} onChange={(event) => update("ownerName", event.target.value)} />
            <Label>E-mail de acesso</Label>
            <Input value={form.email} onChange={(event) => update("email", event.target.value)} />
            <Label>Modalidades, separadas por vírgula</Label>
            <Input value={form.modalities} onChange={(event) => update("modalities", event.target.value)} />
          </div>
        ) : null}
        {step === 3 ? (
          <div className="space-y-3">
            <Label>Iniciais do logo</Label>
            <Input value={form.logoText} onChange={(event) => update("logoText", event.target.value)} />
            <Label>Cor principal</Label>
            <Input type="color" value={form.primary} onChange={(event) => update("primary", event.target.value)} />
            <Label>Texto do banner</Label>
            <Input value={form.bannerLabel} onChange={(event) => update("bannerLabel", event.target.value)} />
            <Label>Gateway de pagamento</Label>
            <select
              className="h-8 w-full border border-input bg-transparent px-2 text-sm"
              value={form.gateway}
              onChange={(event) => update("gateway", event.target.value)}
            >
              <option value="asaas" className="bg-black">Asaas</option>
              <option value="stripe" className="bg-black">Stripe</option>
            </select>
          </div>
        ) : null}
        <div className="mt-5 flex justify-between">
          <Button type="button" variant="outline" disabled={step === 1} onClick={() => setStep(step - 1)}>
            Voltar
          </Button>
          {step < 3 ? (
            <Button type="button" onClick={() => setStep(step + 1)}>
              Continuar
            </Button>
          ) : (
            <Button
              type="button"
              onClick={() => {
                const company = createCompany({
                  ...form,
                  modalities: form.modalities.split(",").map((item) => item.trim()).filter(Boolean),
                });
                router.push(`/app/${company.slug}`);
              }}
            >
              Criar e entrar
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
