"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { roleLabels } from "@/lib/permissions";
import { useCompanyItems } from "@/lib/hooks";
import { useAppStore, useCompany } from "@/lib/store";
import type { Role } from "@/lib/types";

const roles: Role[] = ["gestor", "recepcao", "financeiro", "professor", "marketing"];

export default function ColaboradoresPage() {
  const params = useParams<{ slug: string }>();
  const company = useCompany(params.slug);
  const companyUsers = useCompanyItems(useAppStore((state) => state.users), company?.id);
  const users = companyUsers.filter((item) => item.role !== "aluno");
  const addCollaborator = useAppStore((state) => state.addCollaborator);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("recepcao");

  if (!company) return null;

  return (
    <div>
      <h1 className="font-display text-3xl">Colaboradores</h1>
      <p className="mt-1 text-sm text-muted-foreground">Cada nível vê só as páginas liberadas para ele.</p>
      <form
        className="mt-5 grid gap-2 border border-border p-4 md:grid-cols-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!name || !email) return;
          addCollaborator({ companyId: company.id, name, email, role, title: roleLabels[role] });
          setName("");
          setEmail("");
        }}
      >
        <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nome" />
        <Input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="E-mail" />
        <select className="h-8 border border-input bg-transparent px-2 text-sm" value={role} onChange={(event) => setRole(event.target.value as Role)}>
          {roles.map((item) => (
            <option key={item} value={item} className="bg-black">{roleLabels[item]}</option>
          ))}
        </select>
        <Button type="submit">Convidar</Button>
      </form>
      <div className="mt-4 space-y-2">
        {users.map((user) => (
          <div key={user.id} className="flex justify-between border border-border px-3 py-2 text-sm">
            <span>{user.name} · {user.email}</span>
            <span className="text-primary">{roleLabels[user.role]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
