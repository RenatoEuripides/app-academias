"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { PageBuilder } from "@/components/page-builder";
import { PageRenderer } from "@/components/page-renderer";
import { PhotoPicker } from "@/components/photo-picker";
import { StatGrid } from "@/components/stat-grid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { money } from "@/lib/format";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";
import type { PageBlock } from "@/lib/types";

export default function EventEditorPage() {
  const params = useParams<{ slug: string; id: string }>();
  const company = useCompany(params.slug);
  const event = useAppStore((state) => state.events.find((item) => item.id === params.id));
  const plans = useCompanyItems(useAppStore((state) => state.plans), company?.id);
  const classes = useCompanyItems(useAppStore((state) => state.classes), company?.id);
  const allOrders = useAppStore((state) => state.orders);
  const orders = allOrders.filter((item) => item.eventId === params.id);
  const saveEventPage = useAppStore((state) => state.saveEventPage);
  const updateEvent = useAppStore((state) => state.updateEvent);
  const [blocks, setBlocks] = useState<PageBlock[] | null>(null);
  const [lotDraft, setLotDraft] = useState({ name: "", price: "", quantity: "" });
  const [couponDraft, setCouponDraft] = useState({ code: "", percent: "" });

  if (!company || !event) return <p>Evento não encontrado.</p>;
  const current = blocks ?? event.page;
  const sold = event.lots.reduce((sum, lot) => sum + lot.sold, 0);
  const capacity = event.lots.reduce((sum, lot) => sum + lot.quantity, 0);
  const revenue = orders.reduce((sum, order) => sum + order.amount, 0);

  function saveLots(lots: NonNullable<typeof event>["lots"]) {
    if (!event) return;
    updateEvent(event.id, { lots });
  }

  return (
    <div className="min-w-0 overflow-x-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">{event.name}</h1>
          <Link href={`/e/${company.slug}/eventos/${event.slug}`} className="text-sm text-primary">Abrir página pública</Link>
        </div>
        <Button
          onClick={() => {
            saveEventPage(event.id, current);
            toast.success("Página do evento publicada.");
          }}
        >
          Publicar evento
        </Button>
      </div>

      <div className="mt-5">
        <StatGrid
          items={[
            { label: "Lotes", value: String(event.lots.length) },
            { label: "Vendidos", value: String(sold) },
            { label: "Vagas", value: String(capacity) },
            { label: "Receita", value: money(revenue) },
            { label: "Pedidos", value: String(orders.length) },
            { label: "Ocupação", value: `${capacity ? Math.round((sold / capacity) * 100) : 0}%` },
          ]}
        />
      </div>

      <section className="mt-5 border border-border p-4">
        <h2 className="font-display text-3xl">Lotes e valores</h2>
        <p className="mt-1 text-sm text-muted-foreground">O valor e a quantidade definidos aqui aparecem na compra do ingresso.</p>
        <div className="mt-4 space-y-3">
          {event.lots.map((lot) => (
            <div key={lot.id} className="grid gap-2 border border-border p-3 md:grid-cols-4">
              <Input
                defaultValue={lot.name}
                aria-label="Nome do lote"
                onBlur={(input) => saveLots(event.lots.map((item) => (item.id === lot.id ? { ...item, name: input.target.value } : item)))}
              />
              <Input
                defaultValue={String(lot.price)}
                aria-label="Valor do lote"
                onBlur={(input) => saveLots(event.lots.map((item) => (item.id === lot.id ? { ...item, price: Number(input.target.value) || 0 } : item)))}
              />
              <Input
                defaultValue={String(lot.quantity)}
                aria-label="Quantidade do lote"
                onBlur={(input) => {
                  const quantity = Math.max(lot.sold, Number(input.target.value) || 0);
                  saveLots(event.lots.map((item) => (item.id === lot.id ? { ...item, quantity } : item)));
                }}
              />
              <div className="flex items-center justify-between gap-2 text-sm">
                <span>{lot.sold} vendidos</span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={lot.sold > 0}
                  onClick={() => saveLots(event.lots.filter((item) => item.id !== lot.id))}
                >
                  Remover
                </Button>
              </div>
            </div>
          ))}
        </div>
        <form
          className="mt-4 grid gap-2 md:grid-cols-4"
          onSubmit={(submit) => {
            submit.preventDefault();
            if (!lotDraft.name) return;
            saveLots([
              ...event.lots,
              { id: `lt-${Date.now()}`, name: lotDraft.name, price: Number(lotDraft.price) || 0, quantity: Number(lotDraft.quantity) || 0, sold: 0 },
            ]);
            setLotDraft({ name: "", price: "", quantity: "" });
            toast.success("Lote adicionado.");
          }}
        >
          <Input value={lotDraft.name} onChange={(input) => setLotDraft({ ...lotDraft, name: input.target.value })} placeholder="Nome do lote" />
          <Input value={lotDraft.price} onChange={(input) => setLotDraft({ ...lotDraft, price: input.target.value })} placeholder="Valor" />
          <Input value={lotDraft.quantity} onChange={(input) => setLotDraft({ ...lotDraft, quantity: input.target.value })} placeholder="Quantidade" />
          <Button type="submit">Adicionar lote</Button>
        </form>
      </section>

      <section className="mt-5 border border-border p-4">
        <h2 className="font-display text-3xl">Cupons</h2>
        <div className="mt-3 space-y-2">
          {event.coupons.map((coupon) => (
            <div key={coupon.id} className="flex items-center justify-between border border-border px-3 py-2 text-sm">
              <span>{coupon.code}, {coupon.percent}%</span>
              <Button type="button" size="sm" variant="outline" onClick={() => updateEvent(event.id, { coupons: event.coupons.filter((item) => item.id !== coupon.id) })}>
                Remover
              </Button>
            </div>
          ))}
        </div>
        <form
          className="mt-3 grid gap-2 md:grid-cols-3"
          onSubmit={(submit) => {
            submit.preventDefault();
            if (!couponDraft.code) return;
            updateEvent(event.id, {
              coupons: [...event.coupons, { id: `cu-${Date.now()}`, code: couponDraft.code.toUpperCase(), percent: Number(couponDraft.percent) || 0 }],
            });
            setCouponDraft({ code: "", percent: "" });
          }}
        >
          <Input value={couponDraft.code} onChange={(input) => setCouponDraft({ ...couponDraft, code: input.target.value })} placeholder="Código" />
          <Input value={couponDraft.percent} onChange={(input) => setCouponDraft({ ...couponDraft, percent: input.target.value })} placeholder="Desconto %" />
          <Button type="submit">Adicionar cupom</Button>
        </form>
      </section>

      <div className="mt-5 border border-border p-4">
        <PhotoPicker label="Foto do evento" value={event.photo} onChange={(photo) => updateEvent(event.id, { photo })} />
      </div>
      <div className="mt-5 grid min-w-0 gap-6">
        <PageBuilder blocks={current} onChange={setBlocks} />
        <div className="min-w-0 border border-border p-3">
          <p className="mb-3 text-sm text-muted-foreground">Prévia da página</p>
          <PageRenderer company={company} blocks={current} plans={plans} classes={classes} event={event} />
        </div>
      </div>
    </div>
  );
}
