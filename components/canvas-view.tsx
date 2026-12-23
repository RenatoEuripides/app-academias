"use client";

import { videoEmbed } from "@/lib/canvas";
import type { CanvasRow } from "@/lib/types";

export function CanvasView({ rows }: { rows: CanvasRow[] }) {
  return (
    <div className="space-y-3">
      {rows.map((row) => (
        <div
          key={row.id}
          className="grid gap-3 md:grid-cols-12"
          style={{ background: row.background, padding: row.padding }}
        >
          {row.columns.map((column) => (
            <div
              key={column.id}
              className="canvas-col space-y-3"
              style={{ ["--span" as string]: String(Math.min(12, Math.max(1, column.span))) }}
            >
              {column.elements.map((element) => {
                const style = {
                  color: element.color,
                  background: element.background,
                  borderColor: element.borderColor,
                  borderWidth: element.borderWidth,
                  borderStyle: element.borderWidth > 0 ? "solid" : "none",
                  borderRadius: element.radius,
                  padding: element.padding,
                  fontSize: element.fontSize,
                  minHeight: element.height || undefined,
                } as const;

                if (element.kind === "foto") {
                  return element.src ? (
                    <img
                      key={element.id}
                      src={element.src}
                      alt={element.text || "Foto da página"}
                      className="w-full object-cover"
                      style={{ ...style, height: element.height || 220 }}
                    />
                  ) : (
                    <div key={element.id} className="grid place-items-center border border-dashed border-border text-sm text-muted-foreground" style={style}>
                      Foto ainda sem imagem
                    </div>
                  );
                }

                if (element.kind === "video") {
                  const embed = videoEmbed(element.src);
                  if (embed) {
                    return (
                      <iframe
                        key={element.id}
                        src={embed}
                        title={element.text || "Vídeo"}
                        className="w-full"
                        style={{ ...style, height: element.height || 220 }}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    );
                  }
                  return element.src ? (
                    <video key={element.id} src={element.src} controls className="w-full" style={{ ...style, height: element.height || 220 }} />
                  ) : (
                    <div key={element.id} className="grid place-items-center border border-dashed border-border text-sm text-muted-foreground" style={style}>
                      Vídeo ainda sem endereço
                    </div>
                  );
                }

                if (element.kind === "botao") {
                  return (
                    <a
                      key={element.id}
                      href={element.href || "#"}
                      className="inline-flex min-h-11 items-center font-semibold"
                      style={{ ...style, color: element.background === "#78ff00" ? "#000000" : element.color }}
                    >
                      {element.text || "Abrir"}
                    </a>
                  );
                }

                if (!element.text) return null;
                return (
                  <p key={element.id} style={style}>
                    {element.text}
                  </p>
                );
              })}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
