"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";

export default function MensageriaPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const threads = useCompanyItems(useAppStore((state) => state.threads), company?.id);
  const replyThread = useAppStore((state) => state.replyThread);
  const [activeId, setActiveId] = useState(threads[0]?.id ?? "");
  const [text, setText] = useState("");
  const active = threads.find((thread) => thread.id === activeId) ?? threads[0];

  return (
    <div>
      <h1 className="font-display text-3xl">Mensageria</h1>
      <div className="mt-5 grid gap-4 lg:grid-cols-[280px_1fr]">
        <div className="space-y-2">
          {threads.map((thread) => (
            <button
              key={thread.id}
              type="button"
              onClick={() => setActiveId(thread.id)}
              className={`w-full border px-3 py-2 text-left ${active?.id === thread.id ? "border-primary" : "border-border"}`}
            >
              <p className="text-sm">{thread.name}</p>
              <p className="text-xs text-muted-foreground">{thread.channel} · {thread.preview}</p>
            </button>
          ))}
        </div>
        <div className="border border-border p-4">
          {active ? (
            <>
              <h2 className="font-display text-xl">{active.name}</h2>
              <div className="mt-4 space-y-2">
                {active.messages.map((message) => (
                  <p key={message.id} className={`max-w-md px-3 py-2 text-sm ${message.from === "empresa" ? "ml-auto bg-primary text-primary-foreground" : "bg-secondary"}`}>
                    {message.text}
                  </p>
                ))}
              </div>
              <form
                className="mt-4 flex gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!text.trim()) return;
                  replyThread(active.id, text.trim());
                  setText("");
                }}
              >
                <Input value={text} onChange={(event) => setText(event.target.value)} placeholder="Responder" />
                <Button type="submit">Enviar</Button>
              </form>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Nenhuma conversa nesta empresa.</p>
          )}
        </div>
      </div>
    </div>
  );
}
