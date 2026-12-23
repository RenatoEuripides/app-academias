import { uid } from "@/lib/format";
import type { CanvasColumn, CanvasElement, CanvasElementKind, CanvasRow } from "@/lib/types";

export function createElement(kind: CanvasElementKind): CanvasElement {
  return {
    id: uid("el"),
    kind,
    text: kind === "botao" ? "Quero treinar" : "",
    src: "",
    href: "",
    fontSize: kind === "texto" ? 18 : 16,
    color: "#ffffff",
    background: kind === "botao" ? "#78ff00" : "transparent",
    borderColor: "#333333",
    borderWidth: kind === "foto" || kind === "video" ? 0 : 0,
    radius: 0,
    padding: 12,
    height: kind === "foto" || kind === "video" ? 220 : 0,
  };
}

export function createColumn(span = 6): CanvasColumn {
  return { id: uid("col"), span, elements: [createElement("texto")] };
}

export function createRow(): CanvasRow {
  return {
    id: uid("row"),
    background: "#141414",
    padding: 16,
    columns: [createColumn(6), createColumn(6)],
  };
}

export function videoEmbed(url: string) {
  const youtube = url.match(/(?:youtu\.be\/|v=)([\w-]{6,})/);
  if (youtube) return `https://www.youtube.com/embed/${youtube[1]}`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return "";
}
