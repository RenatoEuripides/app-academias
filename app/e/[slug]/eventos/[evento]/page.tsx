"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { CheckoutPanel } from "@/components/checkout-panel";
import { CompanyTheme } from "@/components/company-theme";
import { PageRenderer } from "@/components/page-renderer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { money } from "@/lib/format";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";

export default function EventPublicPage() {
  const params = useParams<{ slug: string; evento: string }>();
  const company = useCompany(params.slug);
  const event = useAppStore((state) =>
    state.events.find((item) => item.companyId === company?.id && item.slug === params.evento),
  );
  const plans = useCompanyItems(useAppStore((state) => state.plans), company?.id);
  const classes = useCompanyItems(useAppStore((state) => state.classes), company?.id);
  const buyTicket = useAppStore((state) => state.buyTicket);
  const [lotId, setLotId] = useState("");
  const [coupon, setCoupon] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [done, setDone] = useState(false);

  const lot = event?.lots.find((item) => item.id === lotId) ?? event?.lots[0];
  const amount = useMemo(() => {
    if (!event || !lot) return 0;
    const found = event.coupons.find((item) => item.code.toLowerCase() === coupon.trim().toLowerCase());
    return found ? Math.round(lot.price * (1 - found.percent / 100)) : lot.price;
  }, [coupon, event, lot]);

  if (!company || !event) return <p className="p-6">Evento não encontrado.</p>;

  return (
    <CompanyTheme company={company}>
      <div className="mx-auto min-h-screen max-w-6xl px-4 py-6">
        <Link href={`/e/${company.slug}`} className="text-sm" style={{ color: company.primary }}>
          {company.name}
        </Link>
        <p className="mt-3 text-sm text-muted-foreground">
          {event.date}, {event.place}
        </p>
        <p className="mt-1 max-w-2xl text-sm">{event.summary}</p>
        <div className="mt-4">
          <PageRenderer company={company} blocks={event.page} plans={plans} classes={classes} event={event} />
        </div>
        <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.9fr]">
          <div className="space-y-3 border border-border p-5">
            <h2 className="font-display text-4xl">Lotes</h2>
            {event.lots.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLotId(item.id)}
                className={`flex w-full items-center justify-between border px-3 py-3 text-left ${lot?.id === item.id ? "border-primary" : "border-border"}`}
              >
                <span>{item.name}</span>
                <span>
                  {item.price === 0 ? "Gratuito" : money(item.price)}, {item.quantity - item.sold} vagas
                </span>
              </button>
            ))}
            <Label>Cupom</Label>
            <Input value={coupon} onChange={(event) => setCoupon(event.target.value)} placeholder="FORJA10" />
            <Label>Nome</Label>
            <Input value={buyerName} onChange={(event) => setBuyerName(event.target.value)} />
            <Label>E-mail</Label>
            <Input value={buyerEmail} onChange={(event) => setBuyerEmail(event.target.value)} />
            <Label>Telefone</Label>
            <Input value={buyerPhone} onChange={(event) => setBuyerPhone(event.target.value)} />
            {done ? <p className="text-sm text-primary">Ingresso confirmado. O lead já está no CRM da empresa.</p> : null}
          </div>
          <CheckoutPanel
            company={company}
            amount={amount}
            title={`${event.name}, ${lot?.name ?? "lote"}`}
            onConfirm={(method) => {
              if (!lot || !buyerName || !buyerEmail) {
                toast.error("Escolha o lote e informe nome e e-mail.");
                return;
              }
              const order = buyTicket({
                companyId: company.id,
                eventId: event.id,
                lotId: lot.id,
                buyerName,
                buyerEmail,
                buyerPhone,
                coupon,
                method,
              });
              if (!order) {
                toast.error("Este lote não tem mais vagas.");
                return;
              }
              setDone(true);
              setBuyerName("");
              setBuyerEmail("");
              setBuyerPhone("");
              setCoupon("");
              toast.success("Compra registrada no financeiro da empresa.");
            }}
          />
        </section>
      </div>
    </CompanyTheme>
  );
}
