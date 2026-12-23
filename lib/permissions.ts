import type { Role } from "@/lib/types";

export const roleLabels: Record<Role, string> = {
  dono: "Dono",
  gestor: "Gestor",
  recepcao: "Recepção",
  financeiro: "Financeiro",
  professor: "Professor",
  marketing: "Marketing",
  aluno: "Aluno",
};

export type CompanyNavKey =
  | "dashboard"
  | "crm"
  | "clientes"
  | "planos"
  | "financeiro"
  | "disparos"
  | "colaboradores"
  | "pagina"
  | "eventos"
  | "treinos"
  | "professores"
  | "suporte"
  | "configuracoes";

const access: Record<Role, CompanyNavKey[]> = {
  dono: [
    "dashboard",
    "crm",
    "clientes",
    "planos",
    "financeiro",
    "disparos",
    "colaboradores",
    "pagina",
    "eventos",
    "treinos",
    "professores",
    "suporte",
    "configuracoes",
  ],
  gestor: [
    "dashboard",
    "crm",
    "clientes",
    "planos",
    "financeiro",
    "disparos",
    "colaboradores",
    "pagina",
    "eventos",
    "treinos",
    "professores",
    "suporte",
    "configuracoes",
  ],
  recepcao: ["dashboard", "crm", "clientes", "planos", "disparos", "eventos", "suporte"],
  financeiro: ["dashboard", "clientes", "planos", "financeiro", "suporte"],
  professor: [],
  marketing: ["dashboard", "crm", "disparos", "pagina", "eventos", "suporte"],
  aluno: [],
};

export function canAccess(role: Role, key: CompanyNavKey) {
  return access[role]?.includes(key) ?? false;
}

export function homeForRole(role: Role, slug: string) {
  if (role === "aluno") return `/aluno/${slug}`;
  if (role === "professor") return `/professor/${slug}`;
  return `/app/${slug}`;
}
