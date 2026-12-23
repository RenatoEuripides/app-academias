"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useSyncExternalStore } from "react";
import { GripVertical } from "lucide-react";
import { PhotoPicker } from "@/components/photo-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createColumn, createElement, createRow } from "@/lib/canvas";
import { uid } from "@/lib/format";
import type { BlockType, CanvasElement, CanvasElementKind, PageBlock } from "@/lib/types";

const catalog: { type: BlockType; label: string }[] = [
  { type: "hero", label: "Hero" },
  { type: "banner", label: "Banner" },
  { type: "modalidades", label: "Modalidades" },
  { type: "horarios", label: "Horários" },
  { type: "planos", label: "Planos" },
  { type: "depoimentos", label: "Depoimentos" },
  { type: "galeria", label: "Galeria" },
  { type: "faq", label: "FAQ" },
  { type: "cta", label: "Chamada" },
  { type: "livre", label: "Seção livre" },
];

const elementKinds: { kind: CanvasElementKind; label: string }[] = [
  { kind: "texto", label: "Texto" },
  { kind: "foto", label: "Foto" },
  { kind: "video", label: "Vídeo" },
  { kind: "botao", label: "Botão" },
];

function ElementEditor({
  element,
  onChange,
  onRemove,
}: {
  element: CanvasElement;
  onChange: (element: CanvasElement) => void;
  onRemove: () => void;
}) {
  function patch(next: Partial<CanvasElement>) {
    onChange({ ...element, ...next });
  }

  return (
    <div className="space-y-2 border border-border p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm">{element.kind}</p>
        <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
          Remover
        </Button>
      </div>
      {element.kind === "texto" || element.kind === "botao" ? (
        <Textarea value={element.text} onChange={(event) => patch({ text: event.target.value })} />
      ) : (
        <Input value={element.text} onChange={(event) => patch({ text: event.target.value })} placeholder="Legenda" />
      )}
      {element.kind === "foto" ? <PhotoPicker value={element.src} onChange={(src) => patch({ src })} label="Foto" /> : null}
      {element.kind === "video" ? (
        <Input value={element.src} onChange={(event) => patch({ src: event.target.value })} placeholder="Endereço do vídeo, YouTube ou arquivo" />
      ) : null}
      {element.kind === "botao" ? (
        <Input value={element.href} onChange={(event) => patch({ href: event.target.value })} placeholder="Link do botão" />
      ) : null}
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs text-muted-foreground">
          Tamanho do texto
          <Input type="number" value={element.fontSize} onChange={(event) => patch({ fontSize: Number(event.target.value) })} />
        </label>
        <label className="text-xs text-muted-foreground">
          Altura
          <Input type="number" value={element.height} onChange={(event) => patch({ height: Number(event.target.value) })} />
        </label>
        <label className="text-xs text-muted-foreground">
          Espaço interno
          <Input type="number" value={element.padding} onChange={(event) => patch({ padding: Number(event.target.value) })} />
        </label>
        <label className="text-xs text-muted-foreground">
          Borda
          <Input type="number" value={element.borderWidth} onChange={(event) => patch({ borderWidth: Number(event.target.value) })} />
        </label>
        <label className="text-xs text-muted-foreground">
          Canto
          <Input type="number" value={element.radius} onChange={(event) => patch({ radius: Number(event.target.value) })} />
        </label>
        <label className="text-xs text-muted-foreground">
          Cor do texto
          <Input type="color" value={element.color} onChange={(event) => patch({ color: event.target.value })} />
        </label>
        <label className="text-xs text-muted-foreground">
          Fundo
          <Input type="color" value={element.background === "transparent" ? "#000000" : element.background} onChange={(event) => patch({ background: event.target.value })} />
        </label>
        <label className="text-xs text-muted-foreground">
          Cor da borda
          <Input type="color" value={element.borderColor} onChange={(event) => patch({ borderColor: event.target.value })} />
        </label>
      </div>
    </div>
  );
}

function FreeformEditor({ block, onChange }: { block: PageBlock; onChange: (block: PageBlock) => void }) {
  const rows = block.rows ?? [];

  function setRows(next: PageBlock["rows"]) {
    onChange({ ...block, rows: next });
  }

  return (
    <div className="mt-3 space-y-3">
      <Button type="button" variant="outline" onClick={() => setRows([...rows, createRow()])}>
        Adicionar linha
      </Button>
      {rows.map((row, rowIndex) => (
        <div key={row.id} className="space-y-3 border border-border p-3">
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-xs text-muted-foreground">
              Fundo da linha
              <Input type="color" value={row.background} onChange={(event) => setRows(rows.map((item) => (item.id === row.id ? { ...item, background: event.target.value } : item)))} />
            </label>
            <label className="text-xs text-muted-foreground">
              Espaço da linha
              <Input
                type="number"
                value={row.padding}
                onChange={(event) => setRows(rows.map((item) => (item.id === row.id ? { ...item, padding: Number(event.target.value) } : item)))}
              />
            </label>
            <Button type="button" variant="outline" size="sm" onClick={() => setRows(rows.map((item) => (item.id === row.id ? { ...item, columns: [...item.columns, createColumn(6)] } : item)))}>
              Adicionar coluna
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setRows(rows.filter((item) => item.id !== row.id))}>
              Remover linha
            </Button>
          </div>
          {row.columns.map((column) => (
            <div key={column.id} className="space-y-2 border border-border/70 p-2">
              <label className="text-xs text-muted-foreground">
                Largura da coluna, de 1 a 12
                <Input
                  type="number"
                  min={1}
                  max={12}
                  value={column.span}
                  onChange={(event) =>
                    setRows(
                      rows.map((item) =>
                        item.id === row.id
                          ? {
                              ...item,
                              columns: item.columns.map((current) =>
                                current.id === column.id ? { ...current, span: Number(event.target.value) } : current,
                              ),
                            }
                          : item,
                      ),
                    )
                  }
                />
              </label>
              <div className="flex flex-wrap gap-2">
                {elementKinds.map((item) => (
                  <Button
                    key={item.kind}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setRows(
                        rows.map((currentRow) =>
                          currentRow.id === row.id
                            ? {
                                ...currentRow,
                                columns: currentRow.columns.map((currentColumn) =>
                                  currentColumn.id === column.id
                                    ? { ...currentColumn, elements: [...currentColumn.elements, createElement(item.kind)] }
                                    : currentColumn,
                                ),
                              }
                            : currentRow,
                        ),
                      )
                    }
                  >
                    {item.label}
                  </Button>
                ))}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setRows(
                      rows.map((currentRow) =>
                        currentRow.id === row.id
                          ? { ...currentRow, columns: currentRow.columns.filter((current) => current.id !== column.id) }
                          : currentRow,
                      ),
                    )
                  }
                >
                  Remover coluna
                </Button>
              </div>
              {column.elements.map((element) => (
                <ElementEditor
                  key={element.id}
                  element={element}
                  onChange={(next) =>
                    setRows(
                      rows.map((currentRow) =>
                        currentRow.id === row.id
                          ? {
                              ...currentRow,
                              columns: currentRow.columns.map((currentColumn) =>
                                currentColumn.id === column.id
                                  ? {
                                      ...currentColumn,
                                      elements: currentColumn.elements.map((current) => (current.id === next.id ? next : current)),
                                    }
                                  : currentColumn,
                              ),
                            }
                          : currentRow,
                      ),
                    )
                  }
                  onRemove={() =>
                    setRows(
                      rows.map((currentRow) =>
                        currentRow.id === row.id
                          ? {
                              ...currentRow,
                              columns: currentRow.columns.map((currentColumn) =>
                                currentColumn.id === column.id
                                  ? { ...currentColumn, elements: currentColumn.elements.filter((current) => current.id !== element.id) }
                                  : currentColumn,
                              ),
                            }
                          : currentRow,
                      ),
                    )
                  }
                />
              ))}
            </div>
          ))}
          <p className="text-xs text-muted-foreground">Linha {rowIndex + 1}</p>
        </div>
      ))}
    </div>
  );
}

function SortableBlock({
  block,
  index,
  total,
  onChange,
  onRemove,
  onMove,
}: {
  block: PageBlock;
  index: number;
  total: number;
  onChange: (block: PageBlock) => void;
  onRemove: () => void;
  onMove: (direction: -1 | 1) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`border border-border bg-card p-4 ${isDragging ? "opacity-70" : ""}`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          className="flex min-h-11 flex-1 cursor-grab items-center gap-2 text-left text-sm text-muted-foreground active:cursor-grabbing"
          style={{ touchAction: "none" }}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" />
          Arrastar {block.type}
        </button>
        <div className="flex gap-1">
          <Button type="button" variant="outline" size="sm" disabled={index === 0} onClick={() => onMove(-1)}>
            Subir
          </Button>
          <Button type="button" variant="outline" size="sm" disabled={index === total - 1} onClick={() => onMove(1)}>
            Descer
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
            Remover
          </Button>
        </div>
      </div>
      <Input value={block.title} onChange={(event) => onChange({ ...block, title: event.target.value })} />
      <Textarea className="mt-2" value={block.body} onChange={(event) => onChange({ ...block, body: event.target.value })} />
      {block.type === "hero" || block.type === "banner" || block.type === "cta" ? (
        <PhotoPicker value={block.photo ?? ""} onChange={(photo) => onChange({ ...block, photo })} label="Foto deste bloco" />
      ) : null}
      {block.type === "hero" || block.type === "banner" ? (
        <Input
          className="mt-2"
          value={block.video ?? ""}
          onChange={(event) => onChange({ ...block, video: event.target.value })}
          placeholder="Vídeo opcional deste bloco"
        />
      ) : null}
      {block.type === "galeria" ? (
        <div className="mt-3 space-y-3">
          {(block.photos ?? ["", "", "", ""]).map((photo, photoIndex) => (
            <PhotoPicker
              key={`${block.id}-${photoIndex}`}
              value={photo}
              label={`Foto ${photoIndex + 1} da galeria`}
              onChange={(next) => {
                const photos = [...(block.photos ?? ["", "", "", ""])];
                photos[photoIndex] = next;
                onChange({ ...block, photos });
              }}
            />
          ))}
        </div>
      ) : null}
      {block.type === "livre" ? <FreeformEditor block={block} onChange={onChange} /> : null}
    </div>
  );
}

export function PageBuilder({
  blocks,
  onChange,
}: {
  blocks: PageBlock[];
  onChange: (blocks: PageBlock[]) => void;
}) {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function lockScroll(lock: boolean) {
    document.body.style.overflow = lock ? "hidden" : "";
  }

  function onDragEnd(event: DragEndEvent) {
    lockScroll(false);
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = blocks.findIndex((block) => block.id === active.id);
    const newIndex = blocks.findIndex((block) => block.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    onChange(arrayMove(blocks, oldIndex, newIndex));
  }

  function move(index: number, direction: -1 | 1) {
    const next = index + direction;
    if (next < 0 || next >= blocks.length) return;
    onChange(arrayMove(blocks, index, next));
  }

  return (
    <div className="grid min-w-0 gap-4 lg:grid-cols-[200px_minmax(0,1fr)]">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">Arraste pela faixa do bloco, no computador ou no celular. Subir e Descer também mudam a ordem.</p>
        {catalog.map((item) => (
          <Button
            key={item.type}
            type="button"
            variant="outline"
            className="w-full justify-start"
            onClick={() =>
              onChange([
                ...blocks,
                item.type === "livre"
                  ? { id: uid("bk"), type: "livre", title: "Seção livre", body: "", rows: [createRow()] }
                  : { id: uid("bk"), type: item.type, title: item.label, body: "Edite este bloco." },
              ])
            }
          >
            {item.label}
          </Button>
        ))}
      </div>
      {mounted ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={() => lockScroll(true)}
          onDragCancel={() => lockScroll(false)}
          onDragEnd={onDragEnd}
        >
          <SortableContext items={blocks.map((block) => block.id)} strategy={verticalListSortingStrategy}>
            <div className="min-w-0 space-y-3">
              {blocks.map((block, index) => (
                <SortableBlock
                  key={block.id}
                  block={block}
                  index={index}
                  total={blocks.length}
                  onChange={(next) => onChange(blocks.map((item) => (item.id === next.id ? next : item)))}
                  onRemove={() => onChange(blocks.filter((item) => item.id !== block.id))}
                  onMove={(direction) => move(index, direction)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <p className="text-sm text-muted-foreground">Carregando o editor da página.</p>
      )}
    </div>
  );
}
