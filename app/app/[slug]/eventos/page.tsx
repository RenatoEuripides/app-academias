"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { slugify } from "@/lib/format";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";

export default function EventosPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const events = useCompanyItems(useAppStore((state) => state.events), company?.id);
  const createEvent = useAppStore((state) => state.createEvent);
  const updateEvent = useAppStore((state) => state.updateEvent);
  const [draft, setDraft] = useState({ name: "", date: "", place: "", price: "50", quantity: "40" });

  if (!company) return null;

  return (
    <div>
      <h1 className="font-display text-3xl">Eventos</h1>
      <p className="mt-1 text-sm text-muted-foreground">Crie a prova com data, local, preço e quantidade. Depois edite a página e os lotes.</p>
      <form
        className="mt-5 grid gap-2 border border-border p-4 md:grid-cols-5"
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
            lots: [{ id: `lt-${Date.now()}`, name: "Lote único", price: Number(draft.price) || 0, quantity: Number(draft.quantity) || 0, sold: 0 }],
            coupons: [],
          });
          setDraft({ name: "", date: "", place: "", price: "50", quantity: "40" });
        }}
      >
        <Input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="Nome do evento" />
        <Input value={draft.date} onChange={(event) => setDraft({ ...draft, date: event.target.value })} placeholder="Data" />
        <Input value={draft.place} onChange={(event) => setDraft({ ...draft, place: event.target.value })} placeholder="Local" />
        <Input value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} placeholder="Preço do lote" />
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
            <Link href={`/app/${company.slug}/eventos/${item.id}`} className="mt-2 inline-block text-sm text-primary">
              Abrir lotes, cupons e página
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
