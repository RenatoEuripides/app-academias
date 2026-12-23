"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { BarList } from "@/components/bar-list";
import { StatGrid } from "@/components/stat-grid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { money, slugify } from "@/lib/format";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";

export default function EventosPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const events = useCompanyItems(useAppStore((state) => state.events), company?.id);
  const orders = useCompanyItems(useAppStore((state) => state.orders), company?.id);
  const createEvent = useAppStore((state) => state.createEvent);
  const updateEvent = useAppStore((state) => state.updateEvent);
  const [draft, setDraft] = useState({ name: "", date: "", place: "", lotName: "1º lote", price: "50", quantity: "40" });

  if (!company) return null;

  const sold = events.reduce((sum, event) => sum + event.lots.reduce((lotSum, lot) => lotSum + lot.sold, 0), 0);
  const capacity = events.reduce((sum, event) => sum + event.lots.reduce((lotSum, lot) => lotSum + lot.quantity, 0), 0);
  const revenue = orders.reduce((sum, order) => sum + order.amount, 0);

  return (
    <div>
      <h1 className="font-display text-3xl">Eventos</h1>
      <p className="mt-1 text-sm text-muted-foreground">Crie a prova e defina os lotes com nome, valor e quantidade.</p>
      <div className="mt-5">
        <StatGrid
          items={[
            { label: "Eventos", value: String(events.length) },
            { label: "Ingressos vendidos", value: String(sold) },
            { label: "Vagas", value: String(capacity) },
            { label: "Receita de ingressos", value: money(revenue) },
            { label: "Pedidos", value: String(orders.length) },
            { label: "Ocupação", value: `${capacity ? Math.round((sold / capacity) * 100) : 0}%` },
          ]}
        />
      </div>
      <section className="mt-5 border border-border p-4">
        <h2 className="font-display text-3xl">Vendidos por evento</h2>
        <div className="mt-4">
          <BarList
            items={events.map((event) => ({
              label: event.name,
              value: event.lots.reduce((sum, lot) => sum + lot.sold, 0),
              hint: `${event.lots.length} lotes`,
            }))}
          />
        </div>
      </section>
      <form
        className="mt-5 grid gap-2 border border-border p-4 md:grid-cols-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (!draft.name.trim()) return;
          createEvent({
            companyId: company.id,
            slug: slugify(draft.name),
            name: draft.name,
            date: draft.date || "A definir",
            place: draft.place || company.city,
            summary: "Evento criado pela empresa.",
            lots: [{ id: `lt-${Date.now()}`, name: draft.lotName || "1º lote", price: Number(draft.price) || 0, quantity: Number(draft.quantity) || 0, sold: 0 }],
            coupons: [],
          });
          setDraft({ name: "", date: "", place: "", lotName: "1º lote", price: "50", quantity: "40" });
        }}
      >
        <Input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="Nome do evento" />
        <Input value={draft.date} onChange={(event) => setDraft({ ...draft, date: event.target.value })} placeholder="Data" />
        <Input value={draft.place} onChange={(event) => setDraft({ ...draft, place: event.target.value })} placeholder="Local" />
        <Input value={draft.lotName} onChange={(event) => setDraft({ ...draft, lotName: event.target.value })} placeholder="Nome do lote" />
        <Input value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} placeholder="Valor do lote" />
        <Input value={draft.quantity} onChange={(event) => setDraft({ ...draft, quantity: event.target.value })} placeholder="Quantidade do lote" />
        <Button type="submit">Criar evento</Button>
      </form>
      <div className="mt-4 space-y-3">
        {events.map((item) => (
          <div key={item.id} className="border border-border p-3">
            <div className="grid gap-2 md:grid-cols-3">
              <Input defaultValue={item.name} onBlur={(event) => updateEvent(item.id, { name: event.target.value })} />
              <Input defaultValue={item.date} onBlur={(event) => updateEvent(item.id, { date: event.target.value })} />
              <Input defaultValue={item.place} onBlur={(event) => updateEvent(item.id, { place: event.target.value })} />
            </div>
            <div className="mt-3 space-y-2">
              {item.lots.map((lot) => (
                <p key={lot.id} className="text-sm text-muted-foreground">
                  {lot.name}: {lot.price === 0 ? "Gratuito" : money(lot.price)}, {lot.sold} de {lot.quantity} vendidos
                </p>
              ))}
            </div>
            <Link href={`/app/${company.slug}/eventos/${item.id}`} className="mt-2 inline-block text-sm text-primary">
              Definir lotes, valores e página
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
