"use client";

import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { uid } from "@/lib/format";
import type { BlockType, PageBlock } from "@/lib/types";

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
];

function SortableBlock({
  block,
  onChange,
  onRemove,
}: {
  block: PageBlock;
  onChange: (block: PageBlock) => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: block.id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className="border border-border bg-card p-4"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <button type="button" className="flex items-center gap-2 text-sm text-muted-foreground" {...attributes} {...listeners}>
          <GripVertical className="size-4" />
          {block.type}
        </button>
        <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
          Remover
        </Button>
      </div>
      <Input value={block.title} onChange={(event) => onChange({ ...block, title: event.target.value })} />
      <Textarea
        className="mt-2"
        value={block.body}
        onChange={(event) => onChange({ ...block, body: event.target.value })}
      />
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
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = blocks.findIndex((block) => block.id === active.id);
    const newIndex = blocks.findIndex((block) => block.id === over.id);
    onChange(arrayMove(blocks, oldIndex, newIndex));
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">Arraste os blocos na lista. Use estes atalhos para incluir.</p>
        {catalog.map((item) => (
          <Button
            key={item.type}
            type="button"
            variant="outline"
            className="w-full justify-start"
            onClick={() =>
              onChange([
                ...blocks,
                { id: uid("bk"), type: item.type, title: item.label, body: "Edite este bloco." },
              ])
            }
          >
            {item.label}
          </Button>
        ))}
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={blocks.map((block) => block.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {blocks.map((block) => (
              <SortableBlock
                key={block.id}
                block={block}
                onChange={(next) => onChange(blocks.map((item) => (item.id === next.id ? next : item)))}
                onRemove={() => onChange(blocks.filter((item) => item.id !== block.id))}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
