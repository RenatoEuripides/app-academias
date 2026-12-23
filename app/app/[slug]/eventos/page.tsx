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
  const [name, setName] = useState("");

  if (!company) return null;

  return (
    <div>
      <h1 className="font-display text-3xl">Eventos</h1>
      <form
        className="mt-5 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!name.trim()) return;
          createEvent({
            companyId: company.id,
            slug: slugify(name),
            name,
            date: "A definir",
            place: company.city,
            summary: "Evento criado na demonstração.",
            lots: [{ id: `lt-${Date.now()}`, name: "Lote único", price: 50, quantity: 40, sold: 0 }],
            coupons: [],
          });
          setName("");
        }}
      >
        <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nome do evento" />
        <Button type="submit">Criar evento</Button>
      </form>
      <div className="mt-4 space-y-2">
        {events.map((item) => (
          <Link key={item.id} href={`/app/${company.slug}/eventos/${item.id}`} className="block border border-border px-3 py-3 hover:border-primary">
            <p className="font-display text-xl">{item.name}</p>
            <p className="text-sm text-muted-foreground">{item.date} · {item.lots.length} lotes</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
