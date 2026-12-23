"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { CheckoutPanel } from "@/components/checkout-panel";
import { CompanyTheme } from "@/components/company-theme";
import { SportPhoto } from "@/components/sport-photo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { money } from "@/lib/format";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";

export default function MatriculaPage() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const company = useCompany(params.slug);
  const plans = useCompanyItems(useAppStore((state) => state.plans), company?.id).filter((plan) => plan.active !== false);
  const classes = useCompanyItems(useAppStore((state) => state.classes), company?.id);
  const enrollStudent = useAppStore((state) => state.enrollStudent);
  const login = useAppStore((state) => state.login);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    document: "",
    birthDate: "",
    modality: "",
    classId: "",
    planId: searchParams.get("plano") ?? "",
    fidelity: false,
    contract: false,
  });

  const plan = useMemo(() => plans.find((item) => item.id === form.planId), [form.planId, plans]);

  if (!company) return <p className="p-6">Empresa não encontrada.</p>;

  function update(key: string, value: string | boolean) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <CompanyTheme company={company}>
      <div className="min-h-screen">
        <div className="relative h-64 overflow-hidden">
          <SportPhoto src={company.photo} alt={company.name} className="photo-face absolute inset-0" />
          <div className="absolute inset-0 bg-black/40" />
          <div className="relative mx-auto flex h-full max-w-5xl flex-col justify-end px-4 pb-5">
            <Link href={`/e/${company.slug}`} className="inline-flex min-h-11 items-center text-sm" style={{ color: company.primary }}>
              Voltar para {company.name}
            </Link>
            <h1 className="mt-2 font-display text-5xl">Matrícula</h1>
            <p className="text-sm text-white">Etapa {step} de 3. O cadastro entra no CRM e no financeiro desta empresa.</p>
          </div>
        </div>
        <div className="step-bar" aria-hidden="true">
          <span style={{ width: `${(step / 3) * 100}%`, background: company.primary }} />
        </div>
        <div className="mx-auto grid max-w-5xl gap-6 px-4 py-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-3 border border-border bg-card p-5">
            {step === 1 ? (
              <>
                <Label>Nome completo</Label>
                <Input value={form.name} onChange={(event) => update("name", event.target.value)} />
                <Label>E-mail</Label>
                <Input value={form.email} onChange={(event) => update("email", event.target.value)} />
                <Label>Telefone</Label>
                <Input value={form.phone} onChange={(event) => update("phone", event.target.value)} />
                <Label>CPF</Label>
                <Input value={form.document} onChange={(event) => update("document", event.target.value)} />
                <Label>Nascimento</Label>
                <Input type="date" value={form.birthDate} onChange={(event) => update("birthDate", event.target.value)} />
              </>
            ) : null}
            {step === 2 ? (
              <>
                <Label>Modalidade</Label>
                <select className="h-8 w-full border border-input bg-transparent px-2 text-sm" value={form.modality} onChange={(event) => update("modality", event.target.value)}>
                  <option value="" className="bg-black">Selecione</option>
                  {company.modalities.map((item) => (
                    <option key={item} value={item} className="bg-black">{item}</option>
                  ))}
                </select>
                <Label>Turma e horário</Label>
                <select className="h-8 w-full border border-input bg-transparent px-2 text-sm" value={form.classId} onChange={(event) => update("classId", event.target.value)}>
                  <option value="" className="bg-black">Selecione</option>
                  {classes.map((item) => (
                    <option key={item.id} value={item.id} className="bg-black">{item.name}, {item.schedule}</option>
                  ))}
                </select>
                <Label>Plano</Label>
                <select className="h-8 w-full border border-input bg-transparent px-2 text-sm" value={form.planId} onChange={(event) => update("planId", event.target.value)}>
                  <option value="" className="bg-black">Selecione</option>
                  {plans.map((item) => (
                    <option key={item.id} value={item.id} className="bg-black">{item.name}, {money(item.price)}</option>
                  ))}
                </select>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.fidelity} onChange={(event) => update("fidelity", event.target.checked)} />
                  Aceito a fidelidade do plano escolhido
                </label>
              </>
            ) : null}
            {step === 3 ? (
              <>
                <p className="text-sm text-muted-foreground">
                  Contrato de prestação de serviço de {company.name}. Ao confirmar, o aluno declara ciência das regras da unidade, horários e política de cancelamento.
                </p>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.contract} onChange={(event) => update("contract", event.target.checked)} />
                  Li e assino o contrato
                </label>
              </>
            ) : null}
            <div className="flex justify-between pt-2">
              <Button type="button" variant="outline" disabled={step === 1} onClick={() => setStep(step - 1)}>Voltar</Button>
              {step < 3 ? <Button type="button" onClick={() => setStep(step + 1)}>Continuar</Button> : null}
            </div>
          </div>
          {step === 3 ? (
            <CheckoutPanel
              company={company}
              amount={plan?.price ?? 0}
              title="Primeira mensalidade"
              onConfirm={(method) => {
                if (!form.contract || !form.name || !form.email || !form.planId || !form.classId) {
                  toast.error("Complete os dados, a turma, o plano e o contrato.");
                  return;
                }
                if (!form.fidelity) {
                  toast.error("Aceite a fidelidade do plano escolhido.");
                  return;
                }
              enrollStudent({ ...form, companyId: company.id, method });
                login(form.email);
                toast.success("Matrícula confirmada.");
                router.push(`/aluno/${company.slug}`);
              }}
            />
          ) : (
            <div className="border border-border p-5 text-sm text-muted-foreground">
              <p className="font-display text-3xl text-foreground">{company.name}</p>
              <p className="mt-2">{company.about}</p>
              <p className="mt-3">O pagamento aparece na última etapa, com a identidade visual desta empresa.</p>
            </div>
          )}
        </div>
      </div>
    </CompanyTheme>
  );
}
