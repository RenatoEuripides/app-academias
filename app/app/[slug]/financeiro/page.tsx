"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { BarList } from "@/components/bar-list";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { money } from "@/lib/format";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";
import type { Charge, Gateway, PaymentStatus } from "@/lib/types";

export default function FinanceiroPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const charges = useCompanyItems(useAppStore((state) => state.charges), company?.id);
  const students = useCompanyItems(useAppStore((state) => state.students), company?.id);
  const createCharge = useAppStore((state) => state.createCharge);
  const updateCharge = useAppStore((state) => state.updateCharge);
  const updateCompany = useAppStore((state) => state.updateCompany);
  const [kindFilter, setKindFilter] = useState<"todas" | "receita" | "despesa">("todas");
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "todos">("todos");
  const [draft, setDraft] = useState({
    kind: "receita" as "receita" | "despesa",
    description: "",
    amount: "",
    category: "Mensalidade",
    studentId: "",
    method: "pix" as Charge["method"],
    status: "pendente" as PaymentStatus,
    dueDate: "",
    notes: "",
  });

  const visible = useMemo(
    () =>
      charges.filter((charge) => {
        const kind = charge.kind ?? "receita";
        return (kindFilter === "todas" || kind === kindFilter) && (statusFilter === "todos" || charge.status === statusFilter);
      }),
    [charges, kindFilter, statusFilter],
  );

  if (!company) return null;

  const receitas = charges.filter((item) => (item.kind ?? "receita") === "receita");
  const despesas = charges.filter((item) => item.kind === "despesa");
  const pago = receitas.filter((item) => item.status === "pago" || item.status === "gratuito").reduce((sum, item) => sum + item.amount, 0);
  const pendente = receitas.filter((item) => item.status === "pendente").reduce((sum, item) => sum + item.amount, 0);
  const atrasado = receitas.filter((item) => item.status === "atrasado").reduce((sum, item) => sum + item.amount, 0);
  const gasto = despesas.reduce((sum, item) => sum + item.amount, 0);
  const account = company.gatewayAccount ?? { asaasWallet: "", asaasKeyHint: "", stripeAccount: "", stripeKeyHint: "" };
  const pix = charges.filter((item) => item.method === "pix").length;
  const cartao = charges.filter((item) => item.method === "cartao").length;

  return (
    <div>
      <h1 className="font-display text-3xl">Financeiro</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Lance receita ou despesa e configure o banco de recebimento. O checkout continua com a marca de {company.name}.
      </p>

      <section className="mt-5 border border-border p-4">
        <h2 className="font-display text-3xl">Banco de recebimento</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Meio ativo: {company.gateway === "asaas" ? "Asaas" : "Stripe"}. A troca não muda a identidade visual do checkout.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(["asaas", "stripe"] as Gateway[]).map((gateway) => (
            <Button
              key={gateway}
              type="button"
              variant={company.gateway === gateway ? "default" : "outline"}
              onClick={() => {
                updateCompany(company.id, { gateway });
                toast.success(gateway === "asaas" ? "Asaas definido como banco." : "Stripe definido como banco.");
              }}
            >
              {gateway === "asaas" ? "Asaas" : "Stripe"}
            </Button>
          ))}
        </div>
        {company.gateway === "asaas" ? (
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            <Input
              key="asaas-wallet"
              defaultValue={account.asaasWallet}
              placeholder="Carteira Asaas"
              onBlur={(event) => updateCompany(company.id, { gatewayAccount: { ...account, asaasWallet: event.target.value } })}
            />
            <Input
              key="asaas-key"
              defaultValue={account.asaasKeyHint}
              placeholder="Identificação da chave Asaas"
              onBlur={(event) => updateCompany(company.id, { gatewayAccount: { ...account, asaasKeyHint: event.target.value } })}
            />
          </div>
        ) : (
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            <Input
              key="stripe-account"
              defaultValue={account.stripeAccount}
              placeholder="Conta Stripe"
              onBlur={(event) => updateCompany(company.id, { gatewayAccount: { ...account, stripeAccount: event.target.value } })}
            />
            <Input
              key="stripe-key"
              defaultValue={account.stripeKeyHint}
              placeholder="Identificação da chave Stripe"
              onBlur={(event) => updateCompany(company.id, { gatewayAccount: { ...account, stripeKeyHint: event.target.value } })}
            />
          </div>
        )}
        <p className="mt-3 text-sm text-muted-foreground">Cobranças em PIX: {pix}. Cobranças no cartão: {cartao}.</p>
      </section>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {[
          ["Recebido", money(pago)],
          ["Pendente", money(pendente)],
          ["Atrasado", money(atrasado)],
          ["Despesas", money(gasto)],
          ["Saldo", money(pago - gasto)],
        ].map(([label, value]) => (
          <div key={label} className="border border-border p-4">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-1 font-display text-3xl text-primary">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 border border-border p-4">
        <h2 className="font-display text-3xl">Movimento</h2>
        <div className="mt-4">
          <BarList
            formatValue={money}
            items={[
              { label: "Recebido", value: pago },
              { label: "Pendente", value: pendente },
              { label: "Atrasado", value: atrasado },
              { label: "Despesas", value: gasto },
            ]}
          />
        </div>
      </div>

      <form
        className="mt-5 grid gap-2 border border-border p-4 md:grid-cols-3"
        onSubmit={(event) => {
          event.preventDefault();
          const amount = Number(draft.amount.replace(",", "."));
          if (!draft.description || !amount) {
            toast.error("Informe a descrição e o valor.");
            return;
          }
          createCharge({
            companyId: company.id,
            studentId: draft.studentId || undefined,
            description: draft.description,
            amount,
            method: draft.method,
            status: draft.status,
            kind: draft.kind,
            category: draft.category,
            dueDate: draft.dueDate,
            notes: draft.notes,
          });
          setDraft({ ...draft, description: "", amount: "", notes: "" });
          toast.success("Lançamento registrado.");
        }}
      >
        <select className="h-8 border border-input bg-transparent px-2 text-sm" value={draft.kind} onChange={(event) => setDraft({ ...draft, kind: event.target.value as "receita" | "despesa" })}>
          <option value="receita" className="bg-black">Receita</option>
          <option value="despesa" className="bg-black">Despesa</option>
        </select>
        <Input value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} placeholder="Descrição" />
        <Input value={draft.amount} onChange={(event) => setDraft({ ...draft, amount: event.target.value })} placeholder="Valor" />
        <Input value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} placeholder="Categoria" />
        <select className="h-8 border border-input bg-transparent px-2 text-sm" value={draft.studentId} onChange={(event) => setDraft({ ...draft, studentId: event.target.value })}>
          <option value="" className="bg-black">Sem aluno</option>
          {students.map((student) => (
            <option key={student.id} value={student.id} className="bg-black">{student.name}</option>
          ))}
        </select>
        <select className="h-8 border border-input bg-transparent px-2 text-sm" value={draft.method} onChange={(event) => setDraft({ ...draft, method: event.target.value as Charge["method"] })}>
          <option value="pix" className="bg-black">PIX</option>
          <option value="cartao" className="bg-black">Cartão</option>
          <option value="gratuito" className="bg-black">Gratuito</option>
        </select>
        <select className="h-8 border border-input bg-transparent px-2 text-sm" value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value as PaymentStatus })}>
          <option value="pendente" className="bg-black">Pendente</option>
          <option value="pago" className="bg-black">Pago</option>
          <option value="atrasado" className="bg-black">Atrasado</option>
          <option value="gratuito" className="bg-black">Gratuito</option>
        </select>
        <Input value={draft.dueDate} onChange={(event) => setDraft({ ...draft, dueDate: event.target.value })} placeholder="Vencimento" />
        <Input value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} placeholder="Observação" />
        <Button type="submit">Lançar transação</Button>
      </form>

      <div className="mt-4 flex flex-col gap-2 md:flex-row">
        <select className="h-8 border border-input bg-transparent px-2 text-sm" value={kindFilter} onChange={(event) => setKindFilter(event.target.value as "todas" | "receita" | "despesa")}>
          <option value="todas" className="bg-black">Receitas e despesas</option>
          <option value="receita" className="bg-black">Só receitas</option>
          <option value="despesa" className="bg-black">Só despesas</option>
        </select>
        <select className="h-8 border border-input bg-transparent px-2 text-sm" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as PaymentStatus | "todos")}>
          <option value="todos" className="bg-black">Todos os status</option>
          <option value="pago" className="bg-black">Pago</option>
          <option value="pendente" className="bg-black">Pendente</option>
          <option value="atrasado" className="bg-black">Atrasado</option>
          <option value="gratuito" className="bg-black">Gratuito</option>
        </select>
      </div>

      <div className="mt-4 overflow-x-auto border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-secondary">
            <tr>
              <th className="px-3 py-2">Descrição</th>
              <th className="px-3 py-2">Tipo</th>
              <th className="px-3 py-2">Cliente</th>
              <th className="px-3 py-2">Valor</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Ação</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((charge) => (
              <tr key={charge.id} className="border-t border-border">
                <td className="px-3 py-2">
                  {charge.description}
                  <span className="block text-xs text-muted-foreground">{charge.category}, {charge.dueDate || charge.createdAt}</span>
                </td>
                <td className="px-3 py-2">{charge.kind ?? "receita"}</td>
                <td className="px-3 py-2">{students.find((student) => student.id === charge.studentId)?.name ?? "—"}</td>
                <td className="px-3 py-2">{money(charge.amount)}</td>
                <td className="px-3 py-2">{charge.status}</td>
                <td className="px-3 py-2">
                  {charge.status !== "pago" ? (
                    <Button size="sm" variant="outline" onClick={() => updateCharge(charge.id, { status: "pago" })}>
                      Marcar pago
                    </Button>
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => updateCharge(charge.id, { status: "pendente" })}>
                      Reabrir
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
