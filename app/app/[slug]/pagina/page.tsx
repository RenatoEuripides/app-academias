"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { PageBuilder } from "@/components/page-builder";
import { PageRenderer } from "@/components/page-renderer";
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
  const [blocks, setBlocks] = useState<PageBlock[] | null>(null);
  const current = blocks ?? company?.page ?? [];

  if (!company) return null;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Página pública</h1>
          <p className="text-sm text-muted-foreground">Monte a divulgação arrastando e editando os blocos.</p>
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
      <div className="mt-5 grid gap-6 xl:grid-cols-2">
        <PageBuilder blocks={current} onChange={setBlocks} />
        <PageRenderer company={company} blocks={current} plans={plans} classes={classes} />
      </div>
    </div>
  );
}
