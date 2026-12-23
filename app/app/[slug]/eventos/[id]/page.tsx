"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { PageBuilder } from "@/components/page-builder";
import { PageRenderer } from "@/components/page-renderer";
import { PhotoPicker } from "@/components/photo-picker";
import { Button } from "@/components/ui/button";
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

  if (!company || !event) return <p>Evento não encontrado.</p>;
  const current = blocks ?? event.page;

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
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        {event.lots.map((lot) => (
          <div key={lot.id} className="border border-border p-3 text-sm">
            <p>{lot.name}</p>
            <p className="text-primary">{lot.price === 0 ? "Gratuito" : money(lot.price)}</p>
            <p className="text-muted-foreground">{lot.sold}/{lot.quantity} vendidos</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        Cupons: {event.coupons.map((coupon) => `${coupon.code} (${coupon.percent}%)`).join(", ") || "nenhum"} · pedidos {orders.length}
      </p>
      <div className="mt-5 border border-border p-4">
        <PhotoPicker
          label="Foto do evento"
          value={event.photo}
          onChange={(photo) => updateEvent(event.id, { photo })}
        />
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
