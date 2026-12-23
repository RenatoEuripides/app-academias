"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { PageBuilder } from "@/components/page-builder";
import { PageRenderer } from "@/components/page-renderer";
import { PhotoPicker } from "@/components/photo-picker";
import { StatGrid } from "@/components/stat-grid";
import { Button } from "@/components/ui/button";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";
import type { PageBlock } from "@/lib/types";

export default function PaginaEditorPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const plans = useCompanyItems(useAppStore((state) => state.plans), company?.id);
  const classes = useCompanyItems(useAppStore((state) => state.classes), company?.id);
  const saveCompanyPage = useAppStore((state) => state.saveCompanyPage);
  const updateCompany = useAppStore((state) => state.updateCompany);
  const [blocks, setBlocks] = useState<PageBlock[] | null>(null);
  const current = blocks ?? company?.page ?? [];

  if (!company) return null;

  const gallery = company.gallery?.length ? company.gallery : [company.photo];

  return (
    <div className="min-w-0 overflow-x-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Página pública</h1>
          <p className="text-sm text-muted-foreground">
            Arraste os blocos, troque as fotos e, se quiser, monte uma seção livre com linhas e colunas.
          </p>
        </div>
        <Button
          onClick={() => {
            saveCompanyPage(company.id, current);
            toast.success("Página publicada.");
          }}
        >
          Publicar página
        </Button>
      </div>
      <div className="mt-5">
        <StatGrid
          items={[
            { label: "Blocos", value: String(current.length) },
            { label: "Planos na página", value: String(plans.filter((plan) => plan.active !== false).length) },
            { label: "Turmas na grade", value: String(classes.length) },
            { label: "Fotos da galeria", value: String(gallery.length) },
            { label: "Seções livres", value: String(current.filter((block) => block.type === "livre").length) },
            { label: "Modalidades", value: String(company.modalities.length) },
          ]}
        />
      </div>
      <div className="mt-5 border border-border p-4">
        <h2 className="font-display text-2xl">Fotos da unidade</h2>
        <PhotoPicker
          label="Foto principal da página"
          value={company.photo}
          onChange={(photo) => {
            const previous = company.photo;
            updateCompany(company.id, { photo });
            setBlocks(
              current.map((block) =>
                block.type === "hero" && (!block.photo || block.photo === previous) ? { ...block, photo } : block,
              ),
            );
          }}
        />
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((index) => (
            <PhotoPicker
              key={index}
              label={`Foto ${index + 1} da galeria da unidade`}
              value={gallery[index] ?? ""}
              onChange={(photo) => {
                const next = [...gallery];
                next[index] = photo;
                const photos = next.filter(Boolean);
                updateCompany(company.id, { gallery: photos });
                setBlocks(current.map((block) => (block.type === "galeria" ? { ...block, photos } : block)));
              }}
            />
          ))}
        </div>
      </div>
      <div className="mt-5 grid min-w-0 gap-6">
        <PageBuilder blocks={current} onChange={setBlocks} />
        <div className="min-w-0 border border-border p-3">
          <p className="mb-3 text-sm text-muted-foreground">Prévia da página</p>
          <PageRenderer company={company} blocks={current} plans={plans} classes={classes} />
        </div>
      </div>
    </div>
  );
}
